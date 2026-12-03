import {useEffect,useState} from "react";
import {ScrollView,Text,TextInput,Pressable,Alert,ActivityIndicator} from "react-native";
import {router} from "expo-router";
import {Screen} from "@/components/Screen";
import {useTheme} from "@/theme/ThemeProvider";
import {ProviderId,PROVIDERS} from "@/features/ai/providers";
import {getProviderKey,setProviderKey,deleteProviderKey} from "@/features/ai/keys";
import {getPreference,setPreference} from "@/database/repositories";
import {listProviderModels,ProviderModel} from "@/features/ai/client";

export default function Providers(){
  const {colors}=useTheme();
  const [provider,setProvider]=useState<ProviderId>("openai");
  const [key,setKey]=useState("");
  const [model,setModel]=useState("");
  const [saved,setSaved]=useState(false);
  const [models,setModels]=useState<ProviderModel[]>([]);
  const [loading,setLoading]=useState(false);

  useEffect(()=>{
    let active=true;
    (async()=>{
      const [existing,savedProvider,savedModel]=await Promise.all([
        getProviderKey(provider),getPreference("provider"),getPreference("model"),
      ]);
      if(active){
        setSaved(!!existing);
        if(savedProvider===provider&&savedModel)setModel(savedModel);
      }
    })();
    return()=>{active=false};
  },[provider]);

  const save=async()=>{
    if(!key.trim())return Alert.alert("Enter an API key");
    try{
      await setProviderKey(provider,key.trim());
      await setPreference("provider",provider);
      setKey("");setSaved(true);
      Alert.alert("Saved securely","The key is stored in device secure storage.");
    }catch{
      Alert.alert("Could not save key","The device secure storage operation failed.");
    }
  };

  const loadModels=async()=>{
    setLoading(true);
    try{
      const rows=await listProviderModels(provider);
      setModels(rows);
      if(!rows.length)Alert.alert("No models returned","Enter a model ID manually, or check your provider account.");
      else Alert.alert("Provider verified",rows.length+" model IDs were returned by the provider.");
    }catch(error){
      Alert.alert("Provider check failed",error instanceof Error?error.message:"Check network and key.");
    }finally{
      setLoading(false);
    }
  };

  const chooseModel=async(id:string)=>{
    setModel(id);
    await setPreference("provider",provider);
    await setPreference("model",id);
    Alert.alert("Model selected",id+" will be used for new requests.");
  };

  const remove=()=>Alert.alert("Remove saved key?","This removes the key from this device.",[
    {text:"Cancel",style:"cancel"},
    {text:"Remove",style:"destructive",onPress:async()=>{
      await deleteProviderKey(provider);setSaved(false);setModels([]);
    }},
  ]);

  return <Screen><ScrollView contentContainerStyle={{padding:22}}>
    <Pressable onPress={()=>router.back()}><Text style={{color:colors.accent}}>‹ Back</Text></Pressable>
    <Text style={{fontSize:27,fontWeight:"800",color:colors.text,marginTop:18}}>AI providers</Text>
    <Text style={{color:colors.muted,marginVertical:10,lineHeight:20}}>Bring your own key. Requests go directly from this device to the provider.</Text>
    {Object.entries(PROVIDERS).map(([id,item])=><Pressable key={id} onPress={()=>{setProvider(id as ProviderId);setModel("");setModels([])}} style={{padding:14,borderRadius:12,marginTop:8,borderWidth:1,borderColor:provider===id?colors.accent:colors.border,backgroundColor:colors.surface}}>
      <Text style={{color:colors.text,fontWeight:"700"}}>{item.label}{provider===id?" ✓":""}</Text>
    </Pressable>)}
    <Text style={{color:colors.text,fontWeight:"700",marginTop:20}}>API key</Text>
    <TextInput value={key} onChangeText={setKey} secureTextEntry autoCapitalize="none" placeholder={saved?"Key saved — enter replacement":"Paste your API key"} placeholderTextColor={colors.muted} style={{padding:14,borderRadius:12,borderWidth:1,borderColor:colors.border,color:colors.text,marginTop:7,backgroundColor:colors.surface}}/>
    <Pressable onPress={save} style={{marginTop:12,backgroundColor:colors.accent,padding:15,borderRadius:13,alignItems:"center"}}><Text style={{color:"#fff",fontWeight:"800"}}>Save API key</Text></Pressable>
    {saved&&<><Pressable onPress={loadModels} disabled={loading} style={{marginTop:12,padding:14,borderRadius:12,borderWidth:1,borderColor:colors.border,alignItems:"center"}}>
      {loading?<ActivityIndicator color={colors.accent}/>:<Text style={{color:colors.text,fontWeight:"700"}}>Validate key and load models</Text>}
    </Pressable><Pressable onPress={remove} style={{padding:15,alignItems:"center"}}><Text style={{color:colors.danger,fontWeight:"700"}}>Remove saved key</Text></Pressable></>}
    <Text style={{color:colors.text,fontWeight:"700",marginTop:18}}>Model ID</Text>
    <TextInput value={model} onChangeText={setModel} autoCapitalize="none" placeholder="Paste a model ID returned by your provider" placeholderTextColor={colors.muted} style={{padding:14,borderRadius:12,borderWidth:1,borderColor:colors.border,color:colors.text,marginTop:7,backgroundColor:colors.surface}}/>
    <Pressable onPress={()=>chooseModel(model.trim())} disabled={!model.trim()} style={{padding:13,backgroundColor:colors.accentSoft,borderRadius:12,alignItems:"center",marginTop:10}}><Text style={{color:colors.accent,fontWeight:"800"}}>Use this model ID</Text></Pressable>
    {models.length>0&&<><Text style={{color:colors.text,fontWeight:"700",marginTop:20,marginBottom:8}}>Available models ({models.length})</Text>{models.slice(0,100).map(item=><Pressable key={item.id} onPress={()=>chooseModel(item.id)} style={{padding:12,borderBottomWidth:1,borderColor:colors.border}}>
      <Text style={{color:colors.text,fontWeight:"600"}}>{item.name}</Text>
      <Text style={{color:colors.muted,fontSize:11,marginTop:3}}>{item.id}{item.contextLength?" · "+item.contextLength.toLocaleString()+" context tokens":""}</Text>
    </Pressable>)}</>}
    <Text style={{color:colors.muted,fontSize:12,marginTop:16,lineHeight:18}}>Provider prices, access and rate limits apply. The model list is fetched from the selected provider; only use models enabled in your account.</Text>
  </ScrollView></Screen>;
}
