import {useEffect,useRef,useState} from "react";
import {router,useLocalSearchParams} from "expo-router";
import {Text,ScrollView,Pressable,Alert,ActivityIndicator,Linking} from "react-native";
import {Screen} from "@/components/Screen";
import {useTheme} from "@/theme/ThemeProvider";
import {GitHubDeviceCode,GitHubRepository,startGitHubDeviceFlow,completeGitHubDeviceFlow,getGitHubProfile,listGitHubRepositories,listGitHubBranches,importGitHubRepository,pushProjectToGitHub,disconnectGitHub} from "@/features/github/client";
import {getProjectFiles,getProject} from "@/database/repositories";

export default function GitHubScreen(){
  const {projectId}=useLocalSearchParams<{projectId?:string}>();
  const {colors}=useTheme();
  const [profile,setProfile]=useState<{login:string;name:string|null}|null>(null);
  const [repos,setRepos]=useState<GitHubRepository[]>([]);
  const [selected,setSelected]=useState<GitHubRepository|null>(null);
  const [branches,setBranches]=useState<string[]>([]);
  const [branch,setBranch]=useState("");
  const [device,setDevice]=useState<GitHubDeviceCode|null>(null);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("");
  const abortRef=useRef<AbortController|null>(null);
  const refresh=async()=>{const user=await getGitHubProfile();setProfile(user);setRepos(await listGitHubRepositories())};
  useEffect(()=>{refresh().catch(()=>{});return()=>abortRef.current?.abort()},[]);
  const connect=async()=>{
    setBusy(true);setStatus("Requesting a device code…");
    try{
      const code=await startGitHubDeviceFlow();setDevice(code);
      await Linking.openURL(code.verification_uri);
      const controller=new AbortController();abortRef.current=controller;
      setStatus("Enter "+code.user_code+" on GitHub. Waiting for approval…");
      await completeGitHubDeviceFlow(code,controller.signal,(seconds)=>setStatus("Waiting for GitHub approval. Next check in "+seconds+" seconds."));
      await refresh();setDevice(null);setStatus("GitHub connected.");
    }catch(error){Alert.alert("GitHub connection",error instanceof Error?error.message:"Could not connect to GitHub.");setStatus("")}
    finally{abortRef.current=null;setBusy(false)}
  };
  const chooseRepo=async(repo:GitHubRepository)=>{
    setSelected(repo);setBranches([]);setBranch(repo.default_branch);
    try{const owner=repo.full_name.split("/")[0];const list=await listGitHubBranches(owner,repo.name);setBranches(list.map(item=>item.name));}
    catch{setBranches([repo.default_branch])}
  };
  const importSelected=async()=>{
    if(!selected||!branch)return;
    setBusy(true);
    try{const owner=selected.full_name.split("/")[0];const id=await importGitHubRepository(owner,selected.name,branch);Alert.alert("Repository imported","The supported text files were saved as a local project.",[{text:"Open project",onPress:()=>router.replace(("/project/"+id) as never)},{text:"Later"}])}
    catch(error){Alert.alert("Import failed",error instanceof Error?error.message:"Repository import failed.")}
    finally{setBusy(false)}
  };
  const pushCurrent=async()=>{
    if(!projectId||!selected||!branch)return;
    const project=await getProject(projectId);const files=await getProjectFiles(projectId);
    if(!project||!files.length)return Alert.alert("Nothing to push","This project has no saved files.");
    const owner=selected.full_name.split("/")[0];
    Alert.alert("Review GitHub commit","Repository: "+selected.full_name+"\nBranch: "+branch+"\nFiles to add or update: "+files.length+"\n\nThis creates one commit and will not delete remote files.",[
      {text:"Cancel",style:"cancel"},
      {text:"Create commit",onPress:async()=>{setBusy(true);try{const sha=await pushProjectToGitHub(owner,selected.name,branch,files,"Update "+project.name+" from Codel AI");Alert.alert("Commit pushed","GitHub commit "+sha.slice(0,7)+" was created.");}catch(error){Alert.alert("Push failed",error instanceof Error?error.message:"GitHub push failed.")}finally{setBusy(false)}}}
    ]);
  };
  const disconnect=()=>Alert.alert("Disconnect GitHub?","Remove the GitHub token stored on this device.",[{text:"Cancel",style:"cancel"},{text:"Disconnect",style:"destructive",onPress:async()=>{await disconnectGitHub();setProfile(null);setRepos([]);setSelected(null);setStatus("Disconnected.")}}]);
  return <Screen><ScrollView contentContainerStyle={{padding:20}}>
    <Pressable onPress={()=>router.back()}><Text style={{color:colors.accent}}>‹ Back</Text></Pressable>
    <Text style={{fontSize:27,fontWeight:"800",color:colors.text,marginTop:18}}>GitHub</Text>
    <Text style={{color:colors.muted,lineHeight:21,marginTop:7}}>Connect your account to browse public repositories, import text projects, and push reviewed updates.</Text>
    {profile?<><Text style={{color:colors.text,fontWeight:"700",marginTop:18}}>Connected as {profile.login}</Text><Pressable onPress={disconnect} style={{marginTop:10}}><Text style={{color:colors.danger}}>Disconnect</Text></Pressable></>:<Pressable disabled={busy} onPress={connect} style={{backgroundColor:colors.accent,padding:15,borderRadius:13,alignItems:"center",marginTop:18}}><Text style={{color:"#fff",fontWeight:"800"}}>Connect GitHub</Text></Pressable>}
    {device&&<><Text style={{color:colors.muted,marginTop:15}}>Enter this one-time code on GitHub:</Text><Text selectable style={{fontSize:26,letterSpacing:3,fontWeight:"800",color:colors.text,marginVertical:8}}>{device.user_code}</Text><Pressable onPress={()=>Linking.openURL(device.verification_uri)}><Text style={{color:colors.accent}}>Open {device.verification_uri}</Text></Pressable><Pressable onPress={()=>abortRef.current?.abort()} style={{paddingVertical:10}}><Text style={{color:colors.danger}}>Cancel authorization</Text></Pressable></>}
    {!!status&&<Text style={{color:colors.muted,marginTop:12}}>{status}</Text>}
    {busy&&<ActivityIndicator color={colors.accent} style={{marginTop:14}}/>}
    {profile&&<><Text style={{fontSize:18,fontWeight:"800",color:colors.text,marginTop:25}}>Your public repositories</Text>
      {repos.map(repo=><Pressable key={repo.id} onPress={()=>chooseRepo(repo)} style={{padding:14,borderBottomWidth:1,borderColor:colors.border,backgroundColor:selected?.id===repo.id?colors.accentSoft:"transparent"}}><Text style={{color:colors.text,fontWeight:"700"}}>{repo.full_name}</Text><Text style={{color:colors.muted,fontSize:12,marginTop:3}}>{repo.description||"No description"} · {repo.default_branch}</Text></Pressable>)}
    </>}
    {selected&&<ScrollView style={{padding:15,backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:14,marginTop:18}}><Text style={{color:colors.text,fontWeight:"800"}}>{selected.full_name}</Text><Text style={{color:colors.muted,marginTop:8}}>Choose branch:</Text>{branches.map(item=><Pressable key={item} onPress={()=>setBranch(item)} style={{paddingVertical:8}}><Text style={{color:branch===item?colors.accent:colors.text}}>{branch===item?"✓ ":""}{item}</Text></Pressable>)}<Pressable disabled={busy} onPress={importSelected} style={{marginTop:10,padding:13,backgroundColor:colors.accent,borderRadius:11,alignItems:"center"}}><Text style={{color:"#fff",fontWeight:"700"}}>Import repository as project</Text></Pressable>{projectId&&<Pressable disabled={busy} onPress={pushCurrent} style={{marginTop:10,padding:13,borderRadius:11,borderWidth:1,borderColor:colors.border,alignItems:"center"}}><Text style={{color:colors.text,fontWeight:"700"}}>Push current project (review first)</Text></Pressable>}</ScrollView>}
    <Text style={{fontSize:12,color:colors.muted,lineHeight:18,marginTop:22}}>Requires a GitHub OAuth App with Device Flow enabled and EXPO_PUBLIC_GITHUB_CLIENT_ID configured at build time. Requests public repository access only. Repository pushes create one commit and never delete remote files or branches.</Text>
  </ScrollView></Screen>;
}
