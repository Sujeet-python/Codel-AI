import * as SecureStore from "expo-secure-store";
import {createProjectWithFiles} from "@/database/repositories";
import {validateProjectFiles} from "@/features/projects/pathSafety";

const TOKEN_KEY = "codel-ai.github.access-token";
const API_ROOT = "https://api.github.com";
const API_VERSION = "2026-03-10";
const clientId = process.env.EXPO_PUBLIC_GITHUB_CLIENT_ID ?? "";

export type GitHubDeviceCode = {
  device_code: string;
  user_code: string;
  verification_uri: string;
  expires_in: number;
  interval: number;
};
export type GitHubRepository = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  default_branch: string;
  private: boolean;
  html_url: string;
};

export async function startGitHubDeviceFlow(): Promise<GitHubDeviceCode> {
  if (!clientId.trim()) {
    throw new Error("GitHub is not configured yet. The app owner must set EXPO_PUBLIC_GITHUB_CLIENT_ID for a registered OAuth App with Device Flow enabled.");
  }
  const response = await fetch("https://github.com/login/device/code", {
    method:"POST",
    headers:{"Accept":"application/json","Content-Type":"application/json"},
    body:JSON.stringify({client_id:clientId,scope:"read:user public_repo"}),
  });
  if (!response.ok) throw new Error("GitHub could not start device authorization (HTTP " + response.status + ").");
  const data = await response.json();
  if (!data.device_code || !data.user_code || !data.verification_uri) {
    throw new Error("GitHub returned an incomplete device authorization response.");
  }
  return data as GitHubDeviceCode;
}

function wait(ms:number, signal:AbortSignal) {
  return new Promise<void>((resolve,reject)=>{
    if (signal.aborted) return reject(new Error("Authorization cancelled."));
    const timer=setTimeout(()=>{signal.removeEventListener("abort",abort);resolve()},ms);
    const abort=()=>{clearTimeout(timer);reject(new Error("Authorization cancelled."))};
    signal.addEventListener("abort",abort,{once:true});
  });
}

export async function completeGitHubDeviceFlow(
  device: GitHubDeviceCode,
  signal: AbortSignal,
  onPending?: (seconds:number)=>void,
): Promise<void> {
  let interval=Math.max(5,device.interval);
  const expiresAt=Date.now()+device.expires_in*1000;
  while(Date.now()<expiresAt) {
    await wait(interval*1000,signal);
    const response=await fetch("https://github.com/login/oauth/access_token",{
      method:"POST",
      headers:{"Accept":"application/json","Content-Type":"application/json"},
      body:JSON.stringify({
        client_id:clientId,
        device_code:device.device_code,
        grant_type:"urn:ietf:params:oauth:grant-type:device_code",
      }),
      signal,
    });
    if(!response.ok) throw new Error("GitHub authorization polling failed (HTTP "+response.status+").");
    const data=await response.json();
    if(data.access_token) {
      await SecureStore.setItemAsync(TOKEN_KEY,String(data.access_token),{
        keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
      return;
    }
    if(data.error==="authorization_pending") {
      onPending?.(interval);
      continue;
    }
    if(data.error==="slow_down") {
      interval+=5;
      onPending?.(interval);
      continue;
    }
    if(data.error==="expired_token") throw new Error("The GitHub device code expired. Start again.");
    if(data.error==="access_denied") throw new Error("GitHub authorization was denied.");
    throw new Error("GitHub authorization failed: "+String(data.error_description ?? data.error ?? "unknown error"));
  }
  throw new Error("The GitHub device code expired. Start again.");
}

export async function disconnectGitHub() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

async function githubRequest<T>(path:string,init:RequestInit={}):Promise<T> {
  const token=await SecureStore.getItemAsync(TOKEN_KEY);
  if(!token) throw new Error("Connect your GitHub account first.");
  const headers=new Headers(init.headers);
  headers.set("Accept","application/vnd.github+json");
  headers.set("Authorization","Bearer "+token);
  headers.set("X-GitHub-Api-Version",API_VERSION);
  if(init.body) headers.set("Content-Type","application/json");
  const response=await fetch(API_ROOT+path,{...init,headers});
  if(!response.ok) {
    if(response.status===401) throw new Error("GitHub authorization expired or was revoked. Disconnect and connect again.");
    if(response.status===403) throw new Error("GitHub denied this operation. Check repository access and OAuth scopes.");
    if(response.status===404) throw new Error("GitHub could not find that repository, branch, or file.");
    if(response.status===409) throw new Error("GitHub rejected this write because the branch changed. Refresh before retrying.");
    if(response.status===422) throw new Error("GitHub rejected the proposed change. Check the branch and repository rules.");
    if(response.status===429) throw new Error("GitHub API rate limit reached. Try again later.");
    throw new Error("GitHub request failed (HTTP "+response.status+").");
  }
  if(response.status===204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function getGitHubProfile() {
  return githubRequest<{login:string;name:string|null;avatar_url:string}>("/user");
}

export async function listGitHubRepositories():Promise<GitHubRepository[]> {
  return githubRequest<GitHubRepository[]>("/user/repos?visibility=public&sort=updated&per_page=100");
}

export async function listGitHubBranches(owner:string,repo:string) {
  return githubRequest<Array<{name:string;protected:boolean}>>(
    "/repos/"+encodeURIComponent(owner)+"/"+encodeURIComponent(repo)+"/branches?per_page=100",
  );
}

const TEXT_EXTENSIONS=/\.(md|txt|json|html|htm|css|js|mjs|cjs|ts|tsx|jsx|py|yml|yaml|xml|svg|toml|ini|sh|sql|gitignore|editorconfig)$/i;

function decodeBase64Utf8(value:string) {
  const binary=atob(value.replace(/\s/g,""));
  const bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
  return new TextDecoder("utf-8",{fatal:true}).decode(bytes);
}

export async function importGitHubRepository(owner:string,repo:string,branch:string) {
  const base="/repos/"+encodeURIComponent(owner)+"/"+encodeURIComponent(repo);
  const tree=await githubRequest<{tree:Array<{path:string;type:string;sha:string;size?:number}>;truncated:boolean}>(
    base+"/git/trees/"+encodeURIComponent(branch)+"?recursive=1",
  );
  if(tree.truncated) throw new Error("This repository is too large to import in one pass. Import a smaller repository or folder.");
  const selected=tree.tree.filter((item)=>item.type==="blob"&&TEXT_EXTENSIONS.test(item.path)).slice(0,30);
  if(!selected.length) throw new Error("No supported text source files were found in this repository.");
  let total=0;
  const files:Array<{path:string;content:string}>=[];
  for(const item of selected) {
    if((item.size??0)>128*1024) continue;
    const blob=await githubRequest<{content:string;encoding:string}>(
      base+"/git/blobs/"+encodeURIComponent(item.sha),
    );
    if(blob.encoding!=="base64") continue;
    try {
      const content=decodeBase64Utf8(blob.content);
      total+=new TextEncoder().encode(content).length;
      if(total>1024*1024) throw new Error("Repository import exceeds the 1 MB local import limit.");
      files.push({path:item.path,content});
    } catch(error) {
      if(error instanceof Error&&error.message.includes("1 MB")) throw error;
    }
  }
  const safeFiles=validateProjectFiles(files);
  return createProjectWithFiles(owner+"/"+repo+" import",safeFiles,"github-import");
}

export async function pushProjectToGitHub(
  owner:string,
  repo:string,
  branch:string,
  files:Array<{path:string;content:string}>,
  message:string,
):Promise<string> {
  const safeFiles=validateProjectFiles(files);
  const base="/repos/"+encodeURIComponent(owner)+"/"+encodeURIComponent(repo);
  const ref=await githubRequest<{object:{sha:string}}>(
    base+"/git/ref/heads/"+encodeURIComponent(branch),
  );
  const parentSha=ref.object.sha;
  const parent=await githubRequest<{tree:{sha:string}}>(base+"/git/commits/"+encodeURIComponent(parentSha));
  const entries=[];
  for(const file of safeFiles) {
    const blob=await githubRequest<{sha:string}>(base+"/git/blobs",{
      method:"POST",
      body:JSON.stringify({content:file.content,encoding:"utf-8"}),
    });
    entries.push({path:file.path,mode:"100644",type:"blob",sha:blob.sha});
  }
  const tree=await githubRequest<{sha:string}>(base+"/git/trees",{
    method:"POST",
    body:JSON.stringify({base_tree:parent.tree.sha,tree:entries}),
  });
  const commit=await githubRequest<{sha:string}>(base+"/git/commits",{
    method:"POST",
    body:JSON.stringify({message:message.trim().slice(0,120)||"Update project with Codel AI",tree:tree.sha,parents:[parentSha]}),
  });
  await githubRequest(base+"/git/refs/heads/"+encodeURIComponent(branch),{
    method:"PATCH",
    body:JSON.stringify({sha:commit.sha,force:false}),
  });
  return commit.sha;
}
