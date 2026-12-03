import {useEffect,useState} from "react";
import {router} from "expo-router";
import {Text,View,ScrollView,Pressable,Switch,Linking} from "react-native";
import {Screen} from "@/components/Screen";
import {useTheme} from "@/theme/ThemeProvider";
import {getPreference,setPreference} from "@/database/repositories";
import {SKILLS,SKILL_SOURCES,SkillCategory} from "@/features/skills/catalog";

const CATEGORY_LABELS:Record<SkillCategory,string>={
  planning:"Planning",product:"Product and websites",design:"UI/UX and design",
  frontend:"Frontend engineering",quality:"Quality and accessibility",
  security:"Security",testing:"Testing and verification",
  backend:"Backend and databases",cloud:"Cloud",integration:"Integrations",
};

export default function SkillsScreen(){
  const {colors}=useTheme();
  const [enabled,setEnabled]=useState(true);
  useEffect(()=>{let active=true;getPreference("skills.enabled").then(value=>{if(active)setEnabled(value!=="false")}).catch(()=>{});return()=>{active=false}},[]);
  const toggle=async(value:boolean)=>{setEnabled(value);await setPreference("skills.enabled",value?"true":"false")};
  const categories=[...new Set(SKILLS.map(item=>item.category))];
  const bundled=SKILL_SOURCES.filter(source=>source.use==="bundled-guidance").length;
  return <Screen><ScrollView contentContainerStyle={{padding:20,paddingBottom:36}}>
    <Pressable onPress={()=>router.back()}><Text style={{color:colors.accent}}>‹ Back</Text></Pressable>
    <Text style={{fontSize:28,fontWeight:"800",color:colors.text,marginTop:18}}>Automatic skills</Text>
    <Text style={{color:colors.muted,lineHeight:21,marginTop:7}}>Codel AI detects the task and loads only the relevant playbooks into the model's instructions. You do not need to pick skills manually.</Text>
    <View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:14,padding:15,marginTop:18}}>
      <View style={{flex:1,paddingRight:12}}>
        <Text style={{color:colors.text,fontWeight:"800"}}>Use skills automatically</Text>
        <Text style={{color:colors.muted,fontSize:12,marginTop:4}}>Select task-specific guidance for new requests</Text>
      </View>
      <Switch value={enabled} onValueChange={toggle} trackColor={{true:colors.accent}}/>
    </View>
    <Text style={{color:colors.text,fontWeight:"800",fontSize:18,marginTop:24}}>Bundled playbooks · {SKILLS.length}</Text>
    <Text style={{color:colors.muted,fontSize:12,marginTop:4}}>{bundled} source projects contribute summarized local guidance. The rest are preserved as reference links.</Text>
    {categories.map(category=><View key={category} style={{marginTop:18}}>
      <Text style={{color:colors.accent,fontSize:12,fontWeight:"800",textTransform:"uppercase"}}>{CATEGORY_LABELS[category]}</Text>
      {SKILLS.filter(skill=>skill.category===category).map(skill=><View key={skill.id} style={{paddingVertical:11,borderBottomWidth:1,borderColor:colors.border}}>
        <Text style={{color:colors.text,fontWeight:"700"}}>{skill.name}</Text>
        <Text style={{color:colors.muted,fontSize:12,lineHeight:18,marginTop:3}}>{skill.description}</Text>
      </View>)}
    </View>)}
    <Text style={{color:colors.text,fontWeight:"800",fontSize:18,marginTop:26}}>Connected skill sources · {SKILL_SOURCES.length}</Text>
    {SKILL_SOURCES.map(source=><Pressable key={source.id} onPress={()=>Linking.openURL(source.url)} style={{paddingVertical:12,borderBottomWidth:1,borderColor:colors.border}}>
      <Text style={{color:colors.text,fontWeight:"700"}}>{source.name}</Text>
      <Text style={{color:colors.accent,fontSize:11,marginTop:3}}>{source.repository}</Text>
      <Text style={{color:colors.muted,fontSize:11,marginTop:3}}>{source.license} · {source.use.replace(/-/g," ")}</Text>
      <Text style={{color:colors.muted,fontSize:11,lineHeight:16,marginTop:3}}>{source.note}</Text>
    </Pressable>)}
    <Text style={{color:colors.muted,fontSize:11,lineHeight:17,marginTop:18}}>Skills are instructions, not permissions or tools. They cannot run arbitrary commands, bypass file validation, access credentials or trigger remote services. External skills are not claimed as active unless their content and required tools are actually available.</Text>
  </ScrollView></Screen>;
}
