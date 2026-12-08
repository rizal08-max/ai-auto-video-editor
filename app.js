import { FFmpeg } from "https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js";
import { fetchFile, toBlobURL } from "https://unpkg.com/@ffmpeg/util@0.12.1/dist/esm/index.js";
const $=id=>document.getElementById(id);
let ffmpeg, inputUrl;
function log(s){$("status").textContent=s}
function escDraw(s){return s.replace(/\\/g,"\\\\").replace(/:/g,"\\:").replace(/'/g,"\\'").replace(/%/g,"\\%").replace(/\[/g,"\\[").replace(/\]/g,"\\]")}
$("videoFile").addEventListener("change",e=>{
 const f=e.target.files[0]; if(!f)return;
 if(inputUrl)URL.revokeObjectURL(inputUrl);inputUrl=URL.createObjectURL(f);
 $("preview").src=inputUrl;$("duration").value="";
 $("renderBtn").disabled=false;log(`Video dipilih: ${f.name}\nUkuran: ${(f.size/1048576).toFixed(1)} MB`);
 $("preview").onloadedmetadata=()=>{if(!$("duration").value)$("duration").value=$("preview").duration.toFixed(2)};
});
function makeWordSrt(text,duration){
 const words=text.trim().split(/\s+/).filter(Boolean); if(!words.length)return "";
 const seg=duration/words.length;
 const stamp=t=>{let ms=Math.max(0,Math.round(t*1000)),h=Math.floor(ms/3600000);ms%=3600000;let m=Math.floor(ms/60000);ms%=60000;let s=Math.floor(ms/1000);ms%=1000;return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")},${String(ms).padStart(3,"0")}`};
 return words.map((w,i)=>`${i+1}\n${stamp(i*seg)} --> ${stamp((i+1)*seg)}\n${w}\n`).join("\n");
}
async function loadFF(){
 if(ffmpeg?.loaded)return;
 ffmpeg=new FFmpeg();
 ffmpeg.on("log",({message})=>{if(message)log(message.slice(-700))});
 ffmpeg.on("progress",({progress})=>$("bar").style.width=`${Math.max(0,Math.min(100,progress*100))}%`);
 log("Memuat mesin rendering FFmpeg WebAssembly...");
 const base="https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
 await ffmpeg.load({coreURL:await toBlobURL(`${base}/ffmpeg-core.js`,"text/javascript"),wasmURL:await toBlobURL(`${base}/ffmpeg-core.wasm`,"application/wasm")});
}
$("renderBtn").addEventListener("click",async()=>{
 const f=$("videoFile").files[0]; if(!f)return;
 $("renderBtn").disabled=true;$("download").hidden=true;$("result").hidden=true;$("bar").style.width="0%";
 try{
  await loadFF();
  const ext=(f.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,"")||"mp4";
  const inName=`input.${ext}`,outName="gaming_shorts_v3.mp4";
  await ffmpeg.writeFile(inName,await fetchFile(f));
  const dur=Math.max(.5,Math.min(Number($("duration").value)||$("preview").duration,$("preview").duration));
  const fps=$("fps").value.trim()==="source"? "30":$("fps").value;
  const filters=[];
  if($("blurBg").checked){
   filters.push("[0:v]split=2[bg][fg]");
   filters.push("[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=24:2[blur]");
   filters.push("[fg]scale=1080:1920:force_original_aspect_ratio=decrease[front]");
   filters.push("[blur][front]overlay=(W-w)/2:(H-h)/2,setsar=1[v0]");
  }else{
   filters.push("[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1[v0]");
  }
  let vlabel="v0";
  const text=$("caption").value.trim();
  if(text){
   const srt=makeWordSrt(text,dur);await ffmpeg.writeFile("captions.srt",new TextEncoder().encode(srt));
   const accent=$("accent").value==="yellow"?"&H0000D7FF":$("accent").value==="cyan"?"&H00FFFF00":"&H00FFFFFF";
   filters.push(`[${vlabel}]subtitles=captions.srt:force_style='FontName=Arial,FontSize=${$("fontSize").value},Bold=1,PrimaryColour=${accent},OutlineColour=&H00000000,BorderStyle=1,Outline=3,Shadow=1,Alignment=2,MarginV=230'[v1]`);vlabel="v1";
  }
  const popup=$("popupText").value.trim()||($("popups").checked?"INSANE!":"");
  if(popup){
   // drawtext availability depends on the selected FFmpeg WebAssembly build.
   filters.push(`[${vlabel}]drawtext=text='${escDraw(popup)}':fontcolor=yellow:fontsize=68:borderw=4:bordercolor=black:x=(w-text_w)/2:y=h*0.22:enable='between(t,0,2)'[v2]`);vlabel="v2";
  }
  if($("zoom").checked){
   filters.push(`[${vlabel}]scale=iw*1.035:ih*1.035,crop=1080:1920:(in_w-1080)/2:(in_h-1920)/2[vout]`);vlabel="vout";
  }
  const args=["-i",inName,"-t",String(dur),"-filter_complex",filters.join(";"),"-map",`[${vlabel}]`];
  if($("keepAudio").checked)args.push("-map","0:a?");
  args.push("-r",fps,"-c:v","libx264","-preset","ultrafast","-crf","23");
  const music=$("musicFile").files[0],sfx=$("sfxFile").files[0];
  if(music||sfx){
   if(music){await ffmpeg.writeFile("music.audio",await fetchFile(music));args.push("-i","music.audio")}
   if(sfx){await ffmpeg.writeFile("sfx.audio",await fetchFile(sfx));args.push("-i","sfx.audio")}
   // Audio mixing is intentionally not auto-forced in this beta; preserve original track safely.
   log("File audio tambahan dimuat. Versi beta ini belum melakukan auto-mix track tambahan; audio asli dipertahankan bila dipilih.");
  }
  args.push("-c:a","aac","-b:a","160k","-movflags","+faststart",outName);
  log("Merender video... Jangan tutup browser atau pindah aplikasi.");
  await ffmpeg.exec(args);
  const data=await ffmpeg.readFile(outName);
  const url=URL.createObjectURL(new Blob([data.buffer],{type:"video/mp4"}));
  $("download").href=url;$("download").hidden=false;$("download").textContent="⬇ Unduh MP4 hasil render";
  $("result").src=url;$("result").hidden=false;log("Selesai. Periksa hasil video sebelum dipublikasikan.");
 }catch(err){log("Render gagal: "+(err?.message||String(err))+"\nCoba video lebih pendek/kecil, gunakan browser Chrome terbaru, dan pastikan koneksi internet stabil. Jika filter subtitle/drawtext tidak tersedia di build FFmpeg, efek tersebut perlu dinonaktifkan atau memakai build lain.");}
 finally{$("renderBtn").disabled=false}
});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
