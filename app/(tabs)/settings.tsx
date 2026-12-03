import {router} from "expo-router";
import {Text,View,Pressable,Switch} from "react-native";
import {useState} from "react";
import {Screen} from "@/components/Screen";
import {useTheme} from "@/theme/ThemeProvider";

export default function Settings(){
  const {colors,mode,setMode}=useTheme();
  const [dark,setDark]=useState(mode==="dark");
  const row=(title:string,description:string,action:()=>void)=><Pressable onPress={action} style={{paddingVertical:17,borderBottomWidth:1,borderColor:colors.border}}><Text style={{color:colors.text,fontWeight:"700",fontSize:15}}>{title}</Text><Text style={{color:colors.muted,fontSize:12,marginTop:4}}>{description}</Text></Pressable>;
  return <Screen><View style={{padding:22}}>
    <Text style={{fontSize:28,fontWeight:"800",color:colors.text}}>Settings</Text>
    <Text style={{color:colors.muted,marginTop:6,marginBottom:12}}>Your providers, device, and account connections</Text>
    {row("AI providers and API keys","Add keys, discover models, and choose your default model",()=>router.push("/providers"))}
    {row("Automatic skills","Browse bundled playbooks and control automatic skill selection",()=>router.push("/skills"))}
    <View style={{paddingVertical:17,borderBottomWidth:1,borderColor:colors.border,flexDirection:"row",alignItems:"center",justifyContent:"space-between"}}><View><Text style={{color:colors.text,fontWeight:"700"}}>Dark theme</Text><Text style={{color:colors.muted,fontSize:12,marginTop:4}}>Switch between dark and light appearance</Text></View><Switch value={dark} onValueChange={value=>{setDark(value);setMode(value?"dark":"light")}} trackColor={{true:colors.accent}}/></View>
    {row("GitHub","Connect your account to import and push reviewed project changes",()=>router.push("/github"))}
    {row("Privacy and data","Chats and projects are stored locally; prompts go to your selected provider",()=>router.push("/privacy"))}
    {row("About Codel AI","Open-source BYOK coding assistant · early development",()=>router.push("/about"))}
  </View></Screen>;
}