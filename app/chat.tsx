import {router,useLocalSearchParams} from "expo-router";
import {useEffect,useState,useRef} from "react";
import {View,Text,TextInput,Pressable,ScrollView,KeyboardAvoidingView,Platform,Alert,ActivityIndicator} from "react-native";
import {Screen} from "@/components/Screen";
import {useTheme} from "@/theme/ThemeProvider";
import {createConversation,getMessages,addMessage,updateMessage,recordUsage,getPreference} from "@/database/repositories";
import {chat,CHAT_SYSTEM_PROMPT} from "@/features/ai/orchestrator";
import {streamCompletion} from "@/features/ai/client";
import {ProviderId,PROVIDERS,ChatMessage} from "@/features/ai/providers";
import {classifyTask,TaskType} from "@/features/ai/taskClassifier";
import {selectSkills} from "@/features/skills/selector";
import {buildSkillInstructions,skillNames} from "@/features/skills/prompt";

export default function Chat(){
  const params=useLocalSearchParams<{id?:string;mode?:string}>();
  const {colors}=useTheme();
  const [id,setId]=useState(params.id||"");
  const [items,setItems]=useState<any[]>([]);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const [modelLabel,setModelLabel]=useState("Choose a model");
  const [activeSkills,setActiveSkills]=useState<string[]>([]);
  const scroll=useRef<ScrollView>(null);
  const controllerRef=useRef<AbortController|null>(null);

  useEffect(()=>{
    let active=true;
    (async()=>{
      if(params.id){
        setId(params.id);
        const rows=await getMessages(params.id);
        if(active)setItems(rows);
      }else if(!id){
        const newId=await createConversation(params.mode==="build"?"Website build":"New conversation");
        if(active)setId(newId);
      }else{
        const rows=await getMessages(id);
        if(active)setItems(rows);
      }
    })();
    return()=>{active=false};
  },[id,params.id,params.mode]);

  useEffect(()=>{
    let live=true;
    (async()=>{
      const p=(await getPreference("provider"))||"openai";
      const m=await getPreference("model");
      if(live)setModelLabel((PROVIDERS[p as ProviderId]?.label||p)+(m?" · "+m:" · choose model"));
    })();
    return()=>{live=false};
  },[]);

  const stop=()=>controllerRef.current?.abort();

  const send=async()=>{
    const text=input.trim();
    if(!text||busy||!id)return;
    setInput("");
    setBusy(true);
    const controller=new AbortController();
    controllerRef.current=controller;
    const user=await addMessage(id,"user",text);
    setItems(current=>[...current,user]);
    const history:ChatMessage[]=[
      ...items.map(m=>({role:m.role as ChatMessage["role"],content:m.content})),
      {role:"user",content:text},
    ];
    const shouldBuild=params.mode==="build"||classifyTask(text)==="website_build";
    const task:TaskType=shouldBuild?"website_build":classifyTask(text);
    const skillsEnabled=(await getPreference("skills.enabled"))!=="false";
    const selectedSkills=selectSkills(text,task,skillsEnabled);
    const names=skillNames(selectedSkills);
    const skillContext=buildSkillInstructions(selectedSkills);
    setActiveSkills(names);

    if(shouldBuild){
      try{
        const result=await chat(text,history,true,controller.signal,selectedSkills);
        if(controller.signal.aborted)throw new Error("Generation cancelled.");
        const saved=await addMessage(id,"assistant",result.text);
        setItems(current=>[...current,saved]);
        if(result.projectId){
          Alert.alert("Website project created","The generated files are saved locally.",[
            {text:"Open project",onPress:()=>router.push(("/project/"+result.projectId) as never)},
            {text:"Later"},
          ]);
        }
      }catch(error){
        const cancelled=controller.signal.aborted||(error instanceof Error&&error.name==="AbortError");
        if(!cancelled)Alert.alert("Website generation failed",error instanceof Error?error.message:"The project could not be generated.");
      }finally{
        controllerRef.current=null;
        setBusy(false);
      }
      return;
    }

    const providerSetting=await getPreference("provider");
    const provider=(providerSetting&&providerSetting in PROVIDERS?providerSetting:"openai") as ProviderId;
    const model=await getPreference("model");
    if(!model?.trim()){
      Alert.alert("Choose a model","Open Settings → AI providers, save your API key, then select a model returned by your provider.");
      controllerRef.current=null;
      setBusy(false);
      return;
    }

    let responseText="";
    let usage:{inputTokens?:number;outputTokens?:number;totalTokens?:number}={};
    let assistant:any;
    try{
      assistant=await addMessage(id,"assistant","",{status:"streaming",provider,model});
      setItems(current=>[...current,assistant]);
      for await(const event of streamCompletion(provider,model,[
        {role:"system",content:CHAT_SYSTEM_PROMPT+(skillContext?"\n\n"+skillContext:"")},
        ...history,
      ],controller.signal)){
        if(controller.signal.aborted)break;
        if(event.delta){
          responseText+=event.delta;
          setItems(current=>current.map(item=>item.id===assistant.id?{...item,content:responseText}:item));
        }
        if(event.usage)usage={...usage,...event.usage};
      }
      if(controller.signal.aborted)throw new Error("Generation cancelled.");
      if(!responseText.trim())throw new Error("The provider completed without returning text.");
      await updateMessage(assistant.id,{content:responseText,status:"complete",provider,model,usage:Object.keys(usage).length?usage:undefined});
      setItems(current=>current.map(item=>item.id===assistant.id?{...item,content:responseText,status:"complete"}:item));
      if(Object.keys(usage).length)await recordUsage({conversationId:id,provider,model,inputTokens:usage.inputTokens,outputTokens:usage.outputTokens,totalTokens:usage.totalTokens});
    }catch(error){
      const cancelled=controller.signal.aborted||(error instanceof Error&&error.name==="AbortError");
      const status=cancelled?"cancelled":"failed";
      const message=responseText||(cancelled?"Generation stopped.":"The provider request failed.");
      if(assistant){
        await updateMessage(assistant.id,{content:message,status,provider,model});
        setItems(current=>current.map(item=>item.id===assistant.id?{...item,content:message,status}:item));
      }
      if(!cancelled)Alert.alert("AI request failed",error instanceof Error?error.message:"Check your provider configuration and network connection.");
    }finally{
      controllerRef.current=null;
      setBusy(false);
    }
  };

  return <Screen><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":undefined}>
    <View style={{padding:15,borderBottomWidth:1,borderColor:colors.border,flexDirection:"row",alignItems:"center"}}>
      <Pressable onPress={()=>router.back()}><Text style={{color:colors.accent}}>‹ Back</Text></Pressable>
      <View style={{flex:1,marginLeft:14}}>
        <Text style={{color:colors.text,fontWeight:"700"}}>Codel AI</Text>
        <Text numberOfLines={1} style={{color:colors.muted,fontSize:10}}>{modelLabel}</Text>
      </View>
      <Pressable onPress={()=>router.push("/providers")}><Text style={{color:colors.accent,fontWeight:"700"}}>Model</Text></Pressable>
    </View>
    {activeSkills.length>0&&<View style={{paddingHorizontal:15,paddingVertical:8,borderBottomWidth:1,borderColor:colors.border}}>
      <Text style={{color:colors.accent,fontSize:11,fontWeight:"700"}}>AUTO SKILLS APPLIED ({activeSkills.length})</Text>
      <Text numberOfLines={2} style={{color:colors.muted,fontSize:10,marginTop:3}}>{activeSkills.join(" · ")}</Text>
    </View>}
    <ScrollView ref={scroll} onContentSizeChange={()=>scroll.current?.scrollToEnd({animated:true})} contentContainerStyle={{padding:15,gap:12,flexGrow:1}}>
      {items.length===0&&<View style={{marginTop:40}}>
        <Text style={{color:colors.text,fontSize:25,fontWeight:"800"}}>What are we building?</Text>
        <Text style={{color:colors.muted,marginTop:8,lineHeight:22}}>Ask a question, get coding help, or describe a website. Codel AI automatically selects suitable skills for complex tasks.</Text>
      </View>}
      {items.map((message,i)=><View key={message.id||i} style={{alignSelf:message.role==="user"?"flex-end":"stretch",maxWidth:message.role==="user"?"88%":"100%",backgroundColor:message.role==="user"?colors.accent:colors.surface,borderRadius:16,padding:14,borderWidth:message.role==="assistant"?1:0,borderColor:colors.border}}>
        <Text selectable style={{color:message.role==="user"?"#fff":colors.text,lineHeight:22}}>{message.content||" "}</Text>
        {message.status==="streaming"&&<Text style={{color:colors.muted,fontSize:10,marginTop:5}}>Generating…</Text>}
        {message.status==="cancelled"&&<Text style={{color:colors.muted,fontSize:10,marginTop:5}}>Stopped · partial response</Text>}
        {message.status==="failed"&&<Text style={{color:colors.danger,fontSize:10,marginTop:5}}>Request failed</Text>}
      </View>)}
      {busy&&!items.some(message=>message.status==="streaming")&&<View style={{flexDirection:"row",gap:8,alignItems:"center"}}><ActivityIndicator color={colors.accent}/><Text style={{color:colors.muted}}>Preparing request…</Text></View>}
    </ScrollView>
    <View style={{padding:12,borderTopWidth:1,borderColor:colors.border,flexDirection:"row",gap:8,alignItems:"flex-end"}}>
      <TextInput value={input} onChangeText={setInput} multiline placeholder="Message Codel AI…" placeholderTextColor={colors.muted} style={{flex:1,minHeight:48,maxHeight:120,padding:13,borderRadius:15,color:colors.text,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border}}/>
      {busy?<Pressable onPress={stop} style={{backgroundColor:colors.danger,padding:14,borderRadius:14}}><Text style={{color:"#fff",fontWeight:"800"}}>Stop</Text></Pressable>:<Pressable disabled={!input.trim()} onPress={send} style={{backgroundColor:!input.trim()?colors.muted:colors.accent,padding:15,borderRadius:14}}><Text style={{color:"#fff",fontWeight:"800"}}>↑</Text></Pressable>}
    </View>
  </KeyboardAvoidingView></Screen>;
}
