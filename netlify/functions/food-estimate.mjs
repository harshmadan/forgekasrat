const out=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json"}});

async function signedInUser(request){
  const token=request.headers.get("authorization")?.replace("Bearer ","");
  if(!token)return null;
  const response=await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`,{headers:{authorization:`Bearer ${token}`,apikey:process.env.SUPABASE_PUBLISHABLE_KEY}});
  return response.ok?response.json():null;
}

export default async request=>{
  if(request.method!=="POST")return out({error:"POST only"},405);
  if(!process.env.GEMINI_API_KEY||!process.env.SUPABASE_URL)return out({error:"Food estimates are not configured yet."},503);
  if(!await signedInUser(request))return out({error:"Sign in required."},401);
  const {description,mealType}=await request.json().catch(()=>({}));
  if(typeof description!=="string"||description.trim().length<3)return out({error:"Describe the meal and rough portions."},400);
  const prompt=`Estimate this Indian household ${mealType||"meal"}: ${description}. Return strict JSON only: {"name":"short normalized meal name","calories":number,"protein":number,"note":"one short uncertainty note"}. Use a realistic middle estimate from the stated rough portions. Do not claim precision. The person avoids whey, soy, legumes, oats, peanuts, banana and seeds; do not suggest them.`;
  const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json"}})});
  if(!response.ok){const failure=await response.json().catch(()=>({}));return out({error:`Gemini estimate unavailable (${response.status}): ${String(failure?.error?.message||"Unknown error").slice(0,180)}`},502);}
  const raw=await response.json();
  try{return out({estimate:JSON.parse(raw.candidates?.[0]?.content?.parts?.[0]?.text)});}catch{return out({error:"Gemini returned an invalid food estimate."},502);}
};
