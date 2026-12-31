document.getElementById("year").textContent = new Date().getFullYear();
const upload=document.getElementById("photo-upload"), canvas=document.getElementById("collage-canvas"), ctx=canvas.getContext("2d");
const sizeOptions={"4 × 6 inches":[600,900],"5 × 7 inches":[750,1050],"A4 (210 × 297 mm)":[794,1123],"12 × 18 inches":[900,1350]};
let selectedSize="12 × 18 inches",orientation="portrait",finish="Natural wood",layout="auto",collageStyle="polaroid",images=[],activePhoto=0;
function setSize(value){selectedSize=value;updateCanvas();document.querySelectorAll("[data-size]").forEach(b=>b.classList.toggle("active",b.dataset.size===value));document.querySelectorAll(".size-card").forEach(b=>b.classList.toggle("selected",b.dataset.size===value));}
function updateCanvas(){const dims=sizeOptions[selectedSize];canvas.width=orientation==="portrait"?dims[0]:dims[1];canvas.height=orientation==="portrait"?dims[1]:dims[0];document.getElementById("preview-size").textContent=selectedSize+" · "+(orientation==="portrait"?"Portrait":"Landscape");drawCollage();}
document.querySelectorAll(".orientation-choice").forEach(b=>b.addEventListener("click",()=>{orientation=b.dataset.orientation;document.querySelectorAll(".orientation-choice").forEach(x=>x.classList.toggle("active",x===b));updateCanvas();}));
document.querySelectorAll("#size-choices [data-size]").forEach(b=>b.addEventListener("click",()=>setSize(b.dataset.size)));
document.querySelectorAll(".size-card").forEach(b=>b.addEventListener("click",()=>{setSize(b.dataset.size);document.getElementById("studio").scrollIntoView({behavior:"smooth"});}));
document.querySelectorAll(".finish").forEach(b=>b.addEventListener("click",()=>{finish=b.dataset.finish;document.querySelectorAll(".finish").forEach(x=>x.classList.toggle("active",x===b));const p=document.getElementById("frame-preview");p.className="frame-preview "+({ "Natural wood":"natural","Black":"black","White":"white","Gold":"gold"}[finish]);document.getElementById("preview-finish").textContent=finish+" frame";}));
document.querySelectorAll(".layout-choice").forEach(b=>b.addEventListener("click",()=>{layout=b.dataset.layout;document.querySelectorAll(".layout-choice").forEach(x=>x.classList.toggle("active",x===b));drawCollage();}));
document.querySelectorAll(".style-card").forEach(b=>b.addEventListener("click",()=>{collageStyle=b.dataset.style;document.querySelectorAll(".style-card").forEach(x=>x.classList.toggle("active",x===b));drawCollage();}));
document.getElementById("design-title").addEventListener("input",drawCollage);
upload.addEventListener("change",()=>{images.forEach(x=>URL.revokeObjectURL(x.url));images=[];const files=[...upload.files].filter(f=>f.type.startsWith("image/")).slice(0,12);for(const file of files){const img=new Image();const url=URL.createObjectURL(file);img.onload=()=>drawCollage();img.src=url;images.push({img,url,name:file.name,zoom:1,offsetX:0,offsetY:0,rotation:0});}document.getElementById("upload-count").textContent=files.length?files.length+" photo(s) selected. Maximum 12 photos.":"No photos selected yet.";document.getElementById("preview-photos").textContent=files.length+" photo(s)";activePhoto=0;refreshPhotoControls();document.getElementById("empty-preview").style.display=files.length?"none":"flex";drawCollage();});
function cover(item,b){const img=item.img,x=b.x,y=b.y,w=b.w,h=b.h,rot=((item.rotation%360)+360)%360,sideways=rot===90||rot===270;const scale=sideways?Math.max(w/img.height,h/img.width):Math.max(w/img.width,h/img.height);const dw=img.width*scale*item.zoom,dh=img.height*scale*item.zoom;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x+w/2+item.offsetX*w/100,y+h/2+item.offsetY*h/100);ctx.rotate(rot*Math.PI/180);ctx.drawImage(img,-dw/2,-dh/2,dw,dh);ctx.restore();}
function refreshPhotoControls(){const panel=document.getElementById("photo-adjust"),select=document.getElementById("photo-select");panel.hidden=!images.length;if(!images.length)return;select.innerHTML="";images.forEach((im,i)=>{const opt=document.createElement("option");opt.value=i;opt.textContent=(i+1)+". "+im.name;select.append(opt);});select.value=String(activePhoto);syncAdjustInputs();}
function syncAdjustInputs(){const p=images[activePhoto];if(!p)return;document.getElementById("photo-zoom").value=Math.round(p.zoom*100);document.getElementById("photo-x").value=p.offsetX;document.getElementById("photo-y").value=p.offsetY;document.getElementById("zoom-value").textContent=Math.round(p.zoom*100)+"%";document.getElementById("x-value").textContent=p.offsetX;document.getElementById("y-value").textContent=p.offsetY;}
function updateSelectedPhoto(){syncAdjustInputs();drawCollage();}
document.getElementById("photo-select").addEventListener("change",e=>{activePhoto=Number(e.target.value);syncAdjustInputs();});
document.getElementById("photo-zoom").addEventListener("input",e=>{if(images[activePhoto])images[activePhoto].zoom=Number(e.target.value)/100;updateSelectedPhoto();});
document.getElementById("photo-x").addEventListener("input",e=>{if(images[activePhoto])images[activePhoto].offsetX=Number(e.target.value);updateSelectedPhoto();});
document.getElementById("photo-y").addEventListener("input",e=>{if(images[activePhoto])images[activePhoto].offsetY=Number(e.target.value);updateSelectedPhoto();});
document.getElementById("rotate-left").addEventListener("click",()=>{if(images[activePhoto])images[activePhoto].rotation=(images[activePhoto].rotation+270)%360;updateSelectedPhoto();});
document.getElementById("rotate-right").addEventListener("click",()=>{if(images[activePhoto])images[activePhoto].rotation=(images[activePhoto].rotation+90)%360;updateSelectedPhoto();});
document.getElementById("reset-photo").addEventListener("click",()=>{if(images[activePhoto])Object.assign(images[activePhoto],{zoom:1,offsetX:0,offsetY:0,rotation:0});updateSelectedPhoto();});
function photo(item,x,y,pw,ph,angle=0,border="#fff",caption=""){
 ctx.save();ctx.translate(x+pw/2,y+ph/2);ctx.rotate(angle);ctx.shadowColor="rgba(0,0,0,.2)";ctx.shadowBlur=Math.max(5,pw*.025);ctx.shadowOffsetY=Math.max(3,pw*.012);ctx.fillStyle=border;ctx.fillRect(-pw/2,-ph/2,pw,ph);ctx.shadowColor="transparent";
 const pad=Math.max(5,pw*.045),bottom=caption?Math.max(22,ph*.16):pad;cover(item,{x:-pw/2+pad,y:-ph/2+pad,w:pw-2*pad,h:ph-pad-bottom});
 if(caption){ctx.fillStyle="#333";ctx.font="italic "+Math.max(10,pw*.055)+"px Georgia";ctx.textAlign="center";ctx.fillText(caption,0,ph/2-bottom*.32);}ctx.restore();
}
function heart(x,y,s,color="#b52648"){ctx.save();ctx.fillStyle=color;ctx.font=s+"px Georgia";ctx.textAlign="center";ctx.fillText("♥",x,y);ctx.restore();}
function flower(x,y,s){ctx.save();for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.fillStyle="#e9aeb8";ctx.beginPath();ctx.ellipse(x+Math.cos(a)*s*.48,y+Math.sin(a)*s*.48,s*.25,s*.4,a,0,Math.PI*2);ctx.fill();}ctx.fillStyle="#d4aa48";ctx.beginPath();ctx.arc(x,y,s*.18,0,Math.PI*2);ctx.fill();ctx.restore();}
function drawCollage(){
 const w=canvas.width,h=canvas.height,n=images.length,title=(document.getElementById("design-title").value||"").trim(),pad=w*.055;
 ctx.clearRect(0,0,w,h);ctx.fillStyle=collageStyle==="baby"?"#fffaf4":collageStyle==="scrapbook"?"#e8dfcf":collageStyle==="celebration"?"#211d20":collageStyle==="gallery"?"#f7f5ef":"#eee9e1";ctx.fillRect(0,0,w,h);
 if(!n){document.getElementById("empty-preview").style.display="flex";return;}document.getElementById("empty-preview").style.display="none";const get=i=>images[i%images.length];
 if(collageStyle==="polaroid"){
  ctx.fillStyle="#f9f7f0";ctx.fillRect(0,0,w,h);const count=Math.min(n,8),cols=w>h?4:3,rows=Math.ceil(count/cols),cw=(w-pad*2)/cols,ch=(h-pad*2)/rows;
  for(let i=0;i<count;i++){const col=i%cols,row=Math.floor(i/cols),pw=cw*.88,ph=ch*.88,x=pad+col*cw+(cw-pw)/2,y=pad+row*ch+(ch-ph)/2;photo(get(i),x,y,pw,ph,((i%3)-1)*.035,"#fff",i===0&&title?title:"");if(i%2===0)heart(x+pw*.82,y+ph*.91,Math.max(16,w*.035));}heart(w*.5,h*.045,w*.05);
 }else if(collageStyle==="baby"){
  ctx.fillStyle="#fffdf8";ctx.fillRect(0,0,w,h);flower(w*.12,h*.08,w*.09);flower(w*.88,h*.08,w*.09);flower(w*.12,h*.92,w*.09);flower(w*.88,h*.92,w*.09);
  ctx.fillStyle="#a54a59";ctx.textAlign="center";ctx.font="italic "+(w*.055)+"px Georgia";ctx.fillText(title||"A little bundle of joy",w/2,h*.105);photo(get(0),w*.27,h*.18,w*.46,h*.42,0,"#f4e8e5");
  ctx.fillStyle="#a54a59";ctx.font="bold "+(w*.035)+"px Georgia";ctx.fillText("A BEAUTIFUL NEW MEMORY",w/2,h*.67);ctx.font=(w*.026)+"px Georgia";["A day to remember","Loved beyond words","Our little miracle"].forEach((t,i)=>ctx.fillText(t,w/2,h*(.73+i*.055)));
  for(let i=1;i<n&&i<4;i++)photo(get(i),pad+(i-1)*w*.2,h*.82,w*.18,h*.13,(i%2?-.04:.04),"#fff");
 }else if(collageStyle==="celebration"){
  ctx.fillStyle="#211d20";ctx.fillRect(0,0,w,h);ctx.strokeStyle="#c9ad78";ctx.lineWidth=Math.max(2,w*.006);ctx.strokeRect(pad*.45,pad*.45,w-pad*.9,h-pad*.9);
  const mw=w*.62,mh=h*.62;photo(get(0),(w-mw)/2,h*.13,mw,mh,0,"#f8f3e8");for(let i=1;i<n&&i<5;i++)photo(get(i),pad+(i-1)*(w*.19),h*.68,w*.17,h*.15,(i%2?-.025:.025),"#fff");
  ctx.fillStyle="#f4e8d0";ctx.textAlign="center";ctx.font=(w*.026)+"px Georgia";ctx.fillText(title||"A DAY TO REMEMBER",w/2,h*.91);heart(w*.5,h*.955,w*.045,"#d8b36e");
 }else if(collageStyle==="scrapbook"){
  ctx.fillStyle="#e8dfcf";ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(w*.5,h*.5);ctx.rotate(-.025);ctx.fillStyle="#f7f0e4";ctx.fillRect(-w*.43,-h*.45,w*.86,h*.9);ctx.restore();
  const coords=[[.08,.12,.42,.28,-.04],[.53,.1,.36,.3,.05],[.12,.45,.39,.28,.04],[.55,.44,.34,.3,-.05],[.1,.76,.34,.16,-.03],[.55,.77,.34,.15,.04]];
  coords.slice(0,Math.min(n,6)).forEach((q,i)=>{const [x,y,pw,ph,a]=q;photo(get(i),w*x,h*y,w*pw,h*ph,a,"#fff");if(i%2===0){ctx.fillStyle="#b9a58e";ctx.save();ctx.translate(w*(x+.12),h*(y-.01));ctx.rotate(-.35);ctx.fillRect(-w*.055,-h*.012,w*.11,h*.024);ctx.restore();}});
  ctx.fillStyle="#42392f";ctx.textAlign="center";ctx.font="italic "+(w*.055)+"px Georgia";ctx.fillText(title||"Our story",w*.5,h*.96);flower(w*.49,h*.58,w*.09);
 }else{
  ctx.fillStyle="#f7f5ef";ctx.fillRect(0,0,w,h);ctx.fillStyle="#444";ctx.textAlign="center";ctx.font="italic "+(w*.055)+"px Georgia";ctx.fillText(title||"Our Family",w/2,h*.09);
  const cols=orientation==="landscape"?3:2,rows=Math.ceil(n/cols),gap=w*.035,top=h*.15,cw=(w-pad*2-gap*(cols-1))/cols,ch=(h-top-pad-gap*(rows-1))/rows;
  for(let i=0;i<n;i++){const col=i%cols,row=Math.floor(i/cols);photo(get(i),pad+col*(cw+gap),top+row*(ch+gap),cw,ch,0,"#fff");}flower(w*.1,h*.94,w*.055);flower(w*.9,h*.94,w*.055);
 }
}
document.getElementById("order-whatsapp").addEventListener("click",()=>{if(!images.length){alert("Please upload at least one photo before continuing.");return;}const note=document.getElementById("order-note").value.trim();const msg="Hello Still! I would like to order a custom photo frame.\nSize: "+selectedSize+"\nOrientation: "+orientation+"\nFrame finish: "+finish+"\nCollage layout: "+layout+"\nPhotos selected: "+images.length+"\nPersonalisation: "+(note||"None")+"\nPlease guide me with pricing and order confirmation. I will share my original photos/design for production.";window.open("https://wa.me/918927680255?text="+encodeURIComponent(msg),"_blank","noopener");});
async function loadSocialGallery(){const gallery=document.getElementById("social-gallery");try{const r=await fetch("/api/social-feed");const data=await r.json();if(!r.ok||!Array.isArray(data.items)||!data.items.length){gallery.innerHTML='<p class="gallery-state">Live Instagram and Facebook posts will appear after Meta API credentials are configured.</p>';return;}gallery.replaceChildren();for(const item of data.items){if(!item.media_url)continue;const a=document.createElement("a");a.href=item.permalink||"#social";a.target="_blank";a.rel="noopener";const img=document.createElement("img");img.src=item.thumbnail_url||item.media_url;img.alt=item.caption||"Still frame creation";img.loading="lazy";a.append(img);gallery.append(a);}}catch{gallery.innerHTML='<p class="gallery-state">Social gallery will be available after Meta connection.</p>';}}
setSize(selectedSize);updateCanvas();loadSocialGallery();
document.querySelectorAll(".category-card[data-size]").forEach(card=>card.addEventListener("click",()=>{setSize(card.dataset.size);document.getElementById("studio").scrollIntoView({behavior:"smooth"});}));
document.getElementById("site-search")?.addEventListener("submit",event=>{event.preventDefault();const q=(document.getElementById("search-input")?.value||"").toLowerCase();if(q.includes("collage")||q.includes("upload")||q.includes("design"))document.getElementById("studio").scrollIntoView({behavior:"smooth"});else document.getElementById("frames").scrollIntoView({behavior:"smooth"});});
