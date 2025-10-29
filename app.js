const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const favBtn = document.getElementById("favBtn");
const preview = document.getElementById("colorPreview");
const rgbCodeEl = document.getElementById("rgbCode");
const hexCodeEl = document.getElementById("hexCode");
const historyList = document.getElementById("historyList");
const favList = document.getElementById("favList");

const HISTORY_KEY = "rcg_history_v1";
const FAV_KEY = "rcg_favs_v1";

let currentColor = { rgb: "rgb(0, 0, 0)", hex: "#000000" };
let history = loadFromStorage(HISTORY_KEY) || [];
let favorites = loadFromStorage(FAV_KEY) || [];


function randInt(max){
  return Math.floor(Math.random() * (max + 1));
}
function rgbToHex(r,g,b){
  return "#" + [r,g,b].map(x => x.toString(16).padStart(2,"0")).join("");
}
function getRandomColor(){
  const r = randInt(255);
  const g = randInt(255);
  const b = randInt(255);
  return { rgb: `rgb(${r}, ${g}, ${b})`, hex: rgbToHex(r,g,b) };
}
function loadFromStorage(key){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }catch(e){ return null; }
}
function saveToStorage(key,val){
  try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){}
}


function applyColor(colorObj, addToHistory = true){
  currentColor = colorObj;
  preview.style.background = `${colorObj.hex}`;
  rgbCodeEl.textContent = colorObj.rgb;
  hexCodeEl.textContent = colorObj.hex;
  
  const isFav = favorites.some(f => f.hex === colorObj.hex);
  favBtn.setAttribute("aria-pressed", isFav ? "true" : "false");

  if(addToHistory){
    pushHistory(colorObj);
  }
}

function pushHistory(colorObj){
 
  history = history.filter(h => h.hex !== colorObj.hex);
  history.unshift(colorObj);
  if(history.length > 5) history = history.slice(0,5);
  saveToStorage(HISTORY_KEY, history);
  renderHistory();
}

function renderHistory(){
  historyList.innerHTML = "";
  history.forEach(c => {
    const li = document.createElement("li");
    li.className = "swatch";
    li.title = c.hex;
    li.style.background = c.hex;
    li.setAttribute("tabindex", "0");
    li.setAttribute("role","button");
    li.addEventListener("click", () => applyColor(c, false));
    li.addEventListener("keydown", (e) => {
      if(e.key === "Enter" || e.key === " ") { applyColor(c, false); e.preventDefault(); }
    });
    historyList.appendChild(li);
  });
}

function renderFavorites(){
  favList.innerHTML = "";
  if(favorites.length === 0){
    const msg = document.createElement("div");
    msg.style.color = "var(--muted)";
    msg.style.fontSize = "13px";
    msg.textContent = "No favorites yet — click ★ to save a color.";
    favList.appendChild(msg);
    return;
  }

  favorites.forEach(c => {
    const li = document.createElement("li");
    li.className = "swatch";
    li.style.background = c.hex;
    li.title = c.hex;
    li.setAttribute("tabindex","0");

   
    const rem = document.createElement("button");
    rem.style.position="absolute";
    rem.style.top="6px";
    rem.style.right="6px";
    rem.style.background="rgba(255,255,255,0.85)";
    rem.style.border="none";
    rem.style.padding="2px 6px";
    rem.style.borderRadius="6px";
    rem.style.cursor="pointer";
    rem.style.fontSize="12px";
    rem.textContent = "×";
    rem.title = "Remove favorite";
    rem.addEventListener("click", (ev) => {
      ev.stopPropagation();
      favorites = favorites.filter(f => f.hex !== c.hex);
      saveToStorage(FAV_KEY, favorites);
      renderFavorites();
  
      if(currentColor.hex === c.hex) favBtn.setAttribute("aria-pressed","false");
    });

    li.addEventListener("click", () => applyColor(c, false));
    li.addEventListener("keydown", (e) => {
      if(e.key === "Enter" || e.key === " ") { applyColor(c, false); e.preventDefault(); }
    });

    li.appendChild(rem);
    favList.appendChild(li);
  });
}

function generateAction(){
  const color = getRandomColor();
  applyColor(color, true);
}
async function copyAction(){
  const text = `${currentColor.hex} / ${currentColor.rgb}`;
  try{
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "Copied!";
    setTimeout(()=> copyBtn.textContent = "Copy", 1100);
  }catch(e){
  
    const t = document.createElement("textarea");
    t.value = text;
    document.body.appendChild(t);
    t.select();
    try{ document.execCommand("copy"); copyBtn.textContent = "Copied!"; setTimeout(()=> copyBtn.textContent = "Copy",1100); }
    finally{ t.remove(); }
  }
}

function favAction(){
  const isFav = favorites.some(f => f.hex === currentColor.hex);
  if(isFav){
    favorites = favorites.filter(f => f.hex !== currentColor.hex);
    favBtn.setAttribute("aria-pressed","false");
  } else {
    favorites.unshift(currentColor);
    
    favorites = favorites.filter((v, i, a) => a.findIndex(x => x.hex === v.hex) === i).slice(0, 20);
    favBtn.setAttribute("aria-pressed","true");
  }
  saveToStorage(FAV_KEY, favorites);
  renderFavorites();
}


generateBtn.addEventListener("click", generateAction);
copyBtn.addEventListener("click", copyAction);
favBtn.addEventListener("click", favAction);


document.addEventListener("keydown", (e) => {
  if(e.key === "g") generateAction();
  if(e.key === "c") copyAction();
  if(e.key === "f") favAction();
});


(function init(){
 
  if(history && history.length > 0){
    applyColor(history[0], false);
  } else {
    applyColor(getRandomColor(), true);
  }
  renderHistory();
  renderFavorites();
})();
