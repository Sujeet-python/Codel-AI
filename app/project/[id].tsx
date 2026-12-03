import {useLocalSearchParams,router} from "expo-router";
import {useEffect,useState} from "react";
import {View,Text,TextInput,Pressable,Alert,ScrollView} from "react-native";
import {WebView} from "react-native-webview";
import {Screen} from "@/components/Screen";
import {useTheme} from "@/theme/ThemeProvider";
import {
  getProject,getProjectFiles,saveProjectFile,deleteProject,renameProject,
  renameProjectFile,deleteProjectFile,listFileVersions,restoreFileVersion,
} from "@/database/repositories";
import {buildPreviewHtml} from "@/features/website-builder/preview";
import {exportProject} from "@/features/projects/export";

export default function Project(){
  const {id}=useLocalSearchParams<{id:string}>();
  const {colors}=useTheme();
  const [project,setProject]=useState<any>();
  const [files,setFiles]=useState<any[]>([]);
  const [selected,setSelected]=useState<any>();
  const [content,setContent]=useState("");
  const [preview,setPreview]=useState(false);
  const [previewError,setPreviewError]=useState("");
  const [newPath,setNewPath]=useState("");
  const [renamePath,setRenamePath]=useState("");
  const [projectName,setProjectName]=useState("");
  const [query,setQuery]=useState("");
  const [versions,setVersions]=useState<any[]>([]);
  const [dirty,setDirty]=useState(false);

  const refresh=async()=>{
    const current=await getProject(id);
    const saved=await getProjectFiles(id);
    setProject(current);
    setFiles(saved);
    if(selected){
      const updated=saved.find(file=>file.path===selected.path);
      if(updated){setSelected(updated);setContent(updated.content);setRenamePath(updated.path);setDirty(false)}
      else {setSelected(undefined);setContent("");setRenamePath("");setVersions([]);setDirty(false)}
    }else if(saved.length){
      setSelected(saved[0]);setContent(saved[0].content);setRenamePath(saved[0].path);
    }
    if(current)setProjectName(current.name);
  };

  useEffect(()=>{refresh().catch(()=>Alert.alert("Could not open project","The local project database could not be read."))},[id]);

  const selectFile=async(file:any)=>{
    setSelected(file);setContent(file.content);setRenamePath(file.path);setDirty(false);
    try{setVersions(await listFileVersions(id,file.path))}catch{setVersions([])}
  };
  const save=async()=>{
    if(!selected)return;
    try{
      await saveProjectFile(id,selected.path,content,"manual save");
      setDirty(false);await refresh();setVersions(await listFileVersions(id,selected.path));
      Alert.alert("Saved","Your file was saved locally.");
    }catch(error){Alert.alert("Could not save file",error instanceof Error?error.message:"Check the file path and try again.")}
  };
  const createFile=async()=>{
    const path=newPath.trim();if(!path)return;
    try{
      await saveProjectFile(id,path,"","new file");
      setNewPath("");await refresh();
      const file=(await getProjectFiles(id)).find(item=>item.path===path);
      if(file)selectFile(file);
    }catch(error){Alert.alert("Could not create file",error instanceof Error?error.message:"Use a safe relative path.")}
  };
  const createFolder=async()=>{
    const path=newPath.trim().replace(/\/$/,"");if(!path)return;
    try{
      await saveProjectFile(id,path+"/.keep","","new folder");
      setNewPath("");await refresh();
    }catch(error){Alert.alert("Could not create folder",error instanceof Error?error.message:"Use a safe relative folder path.")}
  };
  const renameFile=async()=>{
    if(!selected||!renamePath.trim())return;
    try{await renameProjectFile(id,selected.path,renamePath.trim());await refresh();Alert.alert("Renamed","The project file path was updated.");}
    catch(error){Alert.alert("Could not rename file",error instanceof Error?error.message:"Check the new path.")}
  };
  const removeFile=()=>{
    if(!selected)return;
    Alert.alert("Delete file?","A previous version will be retained in project history.",[
      {text:"Cancel",style:"cancel"},
      {text:"Delete",style:"destructive",onPress:async()=>{
        try{await deleteProjectFile(id,selected.path);setSelected(undefined);setContent("");await refresh();}
        catch(error){Alert.alert("Delete failed",error instanceof Error?error.message:"Could not delete this file.")}
      }},
    ]);
  };
  const renameCurrentProject=async()=>{
    try{await renameProject(id,projectName);await refresh();Alert.alert("Project renamed","The project name was updated.");}
    catch(error){Alert.alert("Could not rename project",error instanceof Error?error.message:"Enter a valid name.")}
  };
  const removeProject=()=>Alert.alert("Delete project?","This permanently deletes the local project and its saved files.",[
    {text:"Cancel",style:"cancel"},
    {text:"Delete",style:"destructive",onPress:async()=>{await deleteProject(id);router.back();}},
  ]);
  const restore=async(versionId:string)=>{
    Alert.alert("Restore this version?","The current file will be saved to history before restoration.",[
      {text:"Cancel",style:"cancel"},
      {text:"Restore",onPress:async()=>{try{await restoreFileVersion(id,versionId);await refresh();if(selected)setVersions(await listFileVersions(id,selected.path));}catch(error){Alert.alert("Restore failed",error instanceof Error?error.message:"Could not restore this version.")}}},
    ]);
  };
  if(!project)return <Screen><Text style={{color:colors.text,padding:20}}>Loading project…</Text></Screen>;
  const html=buildPreviewHtml(files.map(file=>({path:file.path,content:file.path===selected?.path?content:file.content})));
  const visibleFiles=files.filter(file=>file.path.toLowerCase().includes(query.toLowerCase()));

  return <Screen><View style={{flex:1}}>
    <View style={{padding:12,borderBottomWidth:1,borderColor:colors.border}}>
      <View style={{flexDirection:"row",alignItems:"center"}}>
        <Pressable onPress={()=>router.back()}><Text style={{color:colors.accent}}>‹ Back</Text></Pressable>
        <Text numberOfLines={1} style={{color:colors.text,fontWeight:"800",marginLeft:12,flex:1}}>{project.name}</Text>
        <Pressable onPress={()=>exportProject(project.name,files)}><Text style={{color:colors.accent,fontWeight:"700"}}>Export</Text></Pressable>
        <Pressable onPress={()=>router.push(("/github?projectId="+id) as never)} style={{marginLeft:14}}><Text style={{color:colors.accent,fontWeight:"700"}}>GitHub</Text></Pressable>
      </View>
      <View style={{flexDirection:"row",gap:8,marginTop:10}}>
        <TextInput value={projectName} onChangeText={setProjectName} placeholder="Project name" placeholderTextColor={colors.muted} style={{flex:1,padding:9,borderRadius:9,borderWidth:1,borderColor:colors.border,color:colors.text}}/>
        <Pressable onPress={renameCurrentProject} style={{padding:10,backgroundColor:colors.accentSoft,borderRadius:9}}><Text style={{color:colors.accent,fontWeight:"700"}}>Rename</Text></Pressable>
      </View>
    </View>

    <View style={{flexDirection:"row",padding:10,gap:8,alignItems:"center"}}>
      <Pressable onPress={()=>setPreview(false)} style={{padding:10,backgroundColor:!preview?colors.accent:colors.surface,borderRadius:9}}><Text style={{color:!preview?"#fff":colors.text}}>Files</Text></Pressable>
      <Pressable onPress={()=>{setPreview(true);setPreviewError("")}} style={{padding:10,backgroundColor:preview?colors.accent:colors.surface,borderRadius:9}}><Text style={{color:preview?"#fff":colors.text}}>Preview</Text></Pressable>
      <Pressable onPress={removeProject} style={{padding:10,marginLeft:"auto"}}><Text style={{color:colors.danger}}>Delete project</Text></Pressable>
    </View>

    {preview?<>
      {!!previewError&&<Text style={{color:colors.danger,padding:10}}>{previewError}</Text>}
      <WebView
        originWhitelist={["about:blank"]}
        source={{html,baseUrl:"about:blank"}}
        javaScriptEnabled={false}
        domStorageEnabled={false}
        allowFileAccess={false}
        allowFileAccessFromFileURLs={false}
        allowUniversalAccessFromFileURLs={false}
        sharedCookiesEnabled={false}
        thirdPartyCookiesEnabled={false}
        mixedContentMode="never"
        onShouldStartLoadWithRequest={request=>request.url==="about:blank"||request.url.startsWith("about:blank#")}
        onError={event=>setPreviewError(event.nativeEvent.description||"The website preview could not be loaded.")}
        style={{flex:1,backgroundColor:"#fff"}}
      />
    </>:<>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search project files…" placeholderTextColor={colors.muted} style={{marginHorizontal:12,marginBottom:8,padding:10,borderRadius:9,borderWidth:1,borderColor:colors.border,color:colors.text}}/>
      <ScrollView horizontal style={{maxHeight:48,flexGrow:0}}>
        {visibleFiles.map(file=><Pressable key={file.path} onPress={()=>selectFile(file)} style={{padding:12,borderBottomWidth:selected?.path===file.path?2:0,borderColor:colors.accent}}>
          <Text style={{color:colors.text}}>{file.path}</Text>
        </Pressable>)}
      </ScrollView>
      <View style={{paddingHorizontal:12,paddingBottom:8,gap:8}}>
        <TextInput value={newPath} onChangeText={setNewPath} autoCapitalize="none" placeholder="new-folder/page.html or new-file.ts" placeholderTextColor={colors.muted} style={{padding:10,borderRadius:9,borderWidth:1,borderColor:colors.border,color:colors.text}}/>
        <View style={{flexDirection:"row",gap:8}}>
          <Pressable onPress={createFile} style={{padding:10,backgroundColor:colors.accentSoft,borderRadius:9}}><Text style={{color:colors.accent,fontWeight:"700"}}>New file</Text></Pressable>
          <Pressable onPress={createFolder} style={{padding:10,backgroundColor:colors.accentSoft,borderRadius:9}}><Text style={{color:colors.accent,fontWeight:"700"}}>New folder</Text></Pressable>
        </View>
      </View>
      {selected?<>
        <View style={{paddingHorizontal:12,paddingBottom:6,flexDirection:"row",alignItems:"center"}}>
          <Text style={{color:dirty?colors.accent:colors.muted,fontSize:11,flex:1}}>{dirty?"Unsaved changes":selected.path+" · saved"}</Text>
          <Pressable onPress={removeFile}><Text style={{color:colors.danger,fontSize:12}}>Delete file</Text></Pressable>
        </View>
        <View style={{paddingHorizontal:12,paddingBottom:8,flexDirection:"row",gap:8}}>
          <TextInput value={renamePath} onChangeText={setRenamePath} autoCapitalize="none" placeholder="Rename path" placeholderTextColor={colors.muted} style={{flex:1,padding:9,borderRadius:9,borderWidth:1,borderColor:colors.border,color:colors.text}}/>
          <Pressable onPress={renameFile} style={{padding:10,backgroundColor:colors.accentSoft,borderRadius:9}}><Text style={{color:colors.accent,fontWeight:"700"}}>Rename</Text></Pressable>
        </View>
        <TextInput multiline value={content} onChangeText={value=>{setContent(value);setDirty(value!==selected.content)}} autoCapitalize="none" autoCorrect={false} spellCheck={false} textAlignVertical="top" style={{flex:1,padding:14,color:colors.text,fontFamily:"monospace",fontSize:13,backgroundColor:colors.background}}/>
        <View style={{padding:10,borderTopWidth:1,borderColor:colors.border}}>
          <Pressable onPress={save} style={{padding:13,backgroundColor:colors.accent,alignItems:"center",borderRadius:11}}><Text style={{color:"#fff",fontWeight:"800"}}>Save file</Text></Pressable>
          {versions.length>0&&<><Text style={{color:colors.muted,fontSize:11,marginTop:8}}>Previous versions</Text><ScrollView horizontal>{versions.slice(0,6).map(version=><Pressable key={version.id} onPress={()=>restore(version.id)} style={{padding:8,marginRight:7,borderWidth:1,borderColor:colors.border,borderRadius:8}}><Text style={{color:colors.text,fontSize:10}}>{new Date(version.created_at).toLocaleString()}</Text><Text style={{color:colors.accent,fontSize:10,marginTop:3}}>Restore</Text></Pressable>)}</ScrollView></>}
        </View>
      </>:<View style={{padding:20}}><Text style={{color:colors.muted}}>Select a file or create a new one.</Text></View>}
    </>}
  </View></Screen>;
}
