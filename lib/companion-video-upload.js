// Direct, resumable TUS upload to Supabase Storage. No video bytes pass through Vercel.
const CHUNK=6*1024*1024;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const transient=s=>[408,429,500,502,503,504,520,522,524].includes(s);
function metadata(values){return Object.entries(values).map(([k,v])=>k+" "+btoa(String(v))).join(",")}
export async function uploadIntroVideo({db,owner,file,onProgress=()=>{}}){
 const {data:{session},error}=await db.auth.getSession();
 if(error||!session?.access_token||session.user?.id!==owner)throw Error("Sign in again before uploading.");
 const base=new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
 if(!base.hostname.endsWith(".supabase.co"))throw Error("Storage endpoint is not configured.");
 const host=base.hostname.replace(/\.supabase\.co$/,".storage.supabase.co");
 const endpoint=new URL("https://"+host+"/storage/v1/upload/resumable");
 const headers={Authorization:"Bearer "+session.access_token,apikey:process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,"Tus-Resumable":"1.0.0","x-upsert":"true"};
 const request=async(url,options)=>fetch(url,{...options,headers:{...headers,...options.headers},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(90000)});
 const start=await request(endpoint,{method:"POST",headers:{"Upload-Length":String(file.size),"Upload-Metadata":metadata({bucketName:"virtus-companion-videos",objectName:owner+"/intro.mp4",contentType:"video/mp4",cacheControl:"0"})}});
 if(!start.ok)throw Error("Could not start video upload (HTTP "+start.status+"). Please retry.");
 const loc=start.headers.get("Location");if(!loc)throw Error("Storage did not provide an upload location.");
 const url=new URL(loc,endpoint);if(url.protocol!=="https:"||url.hostname!==host||!url.pathname.startsWith("/storage/v1/upload/resumable/"))throw Error("Unexpected storage upload location.");
 let offset=0,failures=0;
 while(offset<file.size){
  let result;const end=Math.min(offset+CHUNK,file.size);
  try{result=await request(url,{method:"PATCH",headers:{"Content-Type":"application/offset+octet-stream","Upload-Offset":String(offset)},body:file.slice(offset,end)})}catch{}
  if(result?.ok){const h=result.headers.get("Upload-Offset"),next=Number(h);if(!h||!Number.isSafeInteger(next)||next<=offset||next>end)throw Error("Invalid upload progress.");offset=next;failures=0;onProgress(Math.round(offset/file.size*100));continue}
  if(result&&!transient(result.status)&&result.status!==409)throw Error("Video upload failed (HTTP "+result.status+").");
  if(++failures>4)throw Error("Video upload interrupted. Please retry on a stable connection.");
  await delay(1000*failures);
  let status;try{status=await request(url,{method:"HEAD",headers:{}})}catch{continue}
  if(!status.ok){if(transient(status.status))continue;throw Error("Could not resume video upload (HTTP "+status.status+").")}
  const h=status.headers.get("Upload-Offset"),next=Number(h);if(!h||!Number.isSafeInteger(next)||next<offset||next>file.size)throw Error("Invalid resume offset.");offset=next;onProgress(Math.round(offset/file.size*100));
 }
}
