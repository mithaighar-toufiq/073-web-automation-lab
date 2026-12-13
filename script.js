
"use strict";
var KEY="tousi073steps",steps=[];
try{steps=JSON.parse(localStorage.getItem(KEY)||"[]");if(!Array.isArray(steps))steps=[];}catch(e){steps=[];}
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function save(){try{localStorage.setItem(KEY,JSON.stringify(steps));}catch(e){}}
var PAGES=["home","login","shop","cart"];
var ELEMENTS=["loginLink","username","password","loginBtn","logoutLink","shopLink","addShoes","addBag","cartLink","checkoutBtn","welcomeMsg","errorMsg","cartTotal","orderMsg"];
var TARGETS={goto:PAGES,click:ELEMENTS,type:["username","password"],assertText:["(page text)"],assertExists:ELEMENTS,wait:["(pause)"]};
function refreshTargets(){
  var a=$("actionSel").value;
  $("targetSel").innerHTML=TARGETS[a].map(function(t){return '<option value="'+t+'">'+t+"</option>";}).join("");
}
$("actionSel").addEventListener("change",refreshTargets);refreshTargets();
// ---- Mock site state machine ----
var site;
function resetSite(){site={page:"home",user:null,fields:{username:"",password:""},cart:[],msg:"",msgKind:""};renderMock();}
var PRODUCTS={addShoes:{name:"Running Shoes",price:2499},addBag:{name:"Canvas Bag",price:899}};
function cartTotal(){return site.cart.reduce(function(s,i){return s+i.price;},0);}
function renderMock(){
  var head='<div class="bar"><span>mock-shop.test/'+site.page+'</span><span>'+(site.user?"Hi, "+esc(site.user):"guest")+"</span></div>";
  var body="";
  if(site.page==="home")body="<h3>Welcome to Mock Shop</h3><p>A pretend store for automation practice.</p>"+
    (site.user?'<p data-el="welcomeMsg">Welcome back, '+esc(site.user)+'!</p><button data-el="logoutLink">Log out</button>'
              :'<button data-el="loginLink">Log in</button>')+'<button data-el="shopLink">Shop</button>';
  if(site.page==="login")body="<h3>Log in</h3>"+
    '<label>Username<input data-el="username" value="'+esc(site.fields.username)+'"></label>'+
    '<label>Password<input data-el="password" type="password" value="'+esc(site.fields.password)+'"></label>'+
    '<button data-el="loginBtn">Sign in</button>';
  if(site.page==="shop")body="<h3>Shop</h3><p>Running Shoes — <span class='price'>₹2,499</span> <button data-el='addShoes'>Add to cart</button></p>"+
    "<p>Canvas Bag — <span class='price'>₹899</span> <button data-el='addBag'>Add to cart</button></p>"+
    '<button data-el="cartLink">View cart ('+site.cart.length+")</button>";
  if(site.page==="cart")body="<h3>Your cart</h3>"+
    (site.cart.length?site.cart.map(function(i){return "<p>"+esc(i.name)+" — ₹"+i.price.toLocaleString("en-IN")+"</p>";}).join(""):"<p>Cart is empty.</p>")+
    '<p data-el="cartTotal">Total: ₹'+cartTotal().toLocaleString("en-IN")+"</p>"+
    (site.cart.length?'<button data-el="checkoutBtn">Checkout</button>':"");
  var msg=site.msg?'<div class="msg '+(site.msgKind==="ok"?"ok":"bad")+'" data-el="'+(site.msgKind==="ok"?"orderMsg":"errorMsg")+'">'+esc(site.msg)+"</div>":"";
  $("mock").innerHTML=head+msg+body;
}
function findEl(name){return $("mock").querySelector('[data-el="'+name+'"]');}
function execStep(step){
  if(step.action==="goto"){
    if(PAGES.indexOf(step.target)<0)return{ok:false,msg:"unknown page "+step.target};
    site.page=step.target;site.msg="";renderMock();return{ok:true,msg:"navigated to /"+step.target};
  }
  if(step.action==="wait")return{ok:true,msg:"waited (simulated pause)"};
  if(step.action==="assertText"){
    var found=$("mock").textContent.indexOf(step.value)>=0;
    return{ok:found,msg:found?'page contains "'+step.value+'"':'page does NOT contain "'+step.value+'"'};
  }
  if(step.action==="assertExists"){
    var ex=!!findEl(step.target);
    return{ok:ex,msg:ex?"element "+step.target+" exists":"element "+step.target+" NOT found on /"+site.page};
  }
  if(step.action==="type"){
    if(!findEl(step.target))return{ok:false,msg:"field "+step.target+" not on /"+site.page+" — go to the login page first"};
    site.fields[step.target]=step.value;renderMock();
    return{ok:true,msg:"typed into "+step.target+(step.target==="password"?" (hidden)":': "'+step.value+'"')};
  }
  if(step.action==="click"){
    if(!findEl(step.target))return{ok:false,msg:"cannot click "+step.target+" — not present on /"+site.page};
    var t=step.target;site.msg="";
    if(t==="loginLink")site.page="login";
    else if(t==="shopLink")site.page="shop";
    else if(t==="cartLink")site.page="cart";
    else if(t==="logoutLink"){site.user=null;site.page="home";}
    else if(t==="loginBtn"){
      if(site.fields.username==="demo"&&site.fields.password==="demo123"){site.user="demo";site.page="home";}
      else{site.msg="Invalid username or password.";site.msgKind="bad";}
    }
    else if(PRODUCTS[t]){site.cart.push(PRODUCTS[t]);site.msg=PRODUCTS[t].name+" added to cart.";site.msgKind="ok";}
    else if(t==="checkoutBtn"){site.msg="Order placed (mock). Total ₹"+cartTotal().toLocaleString("en-IN");site.msgKind="ok";site.cart=[];}
    renderMock();return{ok:true,msg:"clicked "+t+", now on /"+site.page};
  }
  return{ok:false,msg:"unknown action "+step.action};
}
// ---- Step builder UI ----
function stepLabel(s){return s.action+" "+s.target+(s.value?' "'+s.value+'"':"");}
function renderSteps(){
  $("stepList").innerHTML=steps.length?steps.map(function(s,i){
    return '<div class="step">'+(i+1)+". "+esc(stepLabel(s))+
      ' <button class="small alt" data-up="'+i+'" aria-label="Move step up"><svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true" style="vertical-align:-1px"><path d="M6 11V2M2.5 5.5L6 2l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="small alt" data-down="'+i+'" aria-label="Move step down"><svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true" style="vertical-align:-1px"><path d="M6 1v9M2.5 6.5L6 10l3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="small alt" data-del="'+i+'" aria-label="Delete step"><svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true" style="vertical-align:-1px"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>';
  }).join(""):'<p class="empty">No steps yet. Load a preset or add your own.</p>';
  Array.prototype.forEach.call(document.querySelectorAll("[data-del]"),function(b){b.onclick=function(){steps.splice(+b.getAttribute("data-del"),1);save();renderSteps();};});
  Array.prototype.forEach.call(document.querySelectorAll("[data-up]"),function(b){b.onclick=function(){var i=+b.getAttribute("data-up");if(i>0){var t=steps[i-1];steps[i-1]=steps[i];steps[i]=t;save();renderSteps();}};});
  Array.prototype.forEach.call(document.querySelectorAll("[data-down]"),function(b){b.onclick=function(){var i=+b.getAttribute("data-down");if(i<steps.length-1){var t=steps[i+1];steps[i+1]=steps[i];steps[i]=t;save();renderSteps();}};});
}
$("addStep").onclick=function(){
  var a=$("actionSel").value,t=$("targetSel").value,v=$("valueInput").value.trim();
  if((a==="type"||a==="assertText")&&!v){$("error").textContent="This action needs a value/text.";return;}
  if(steps.length>=30){$("error").textContent="Limit: 30 steps.";return;}
  $("error").textContent="";
  steps.push({action:a,target:t,value:(a==="type"||a==="assertText")?v:""});
  save();renderSteps();
};
$("clearSteps").onclick=function(){steps=[];save();renderSteps();$("summary").textContent="";};
var PRESETS={
  login:[["goto","home",""],["click","loginLink",""],["type","username","demo"],["type","password","demo123"],["click","loginBtn",""],["assertText","(page text)","Welcome back, demo!"]],
  loginFail:[["goto","login",""],["type","username","demo"],["type","password","wrong"],["click","loginBtn",""],["assertExists","errorMsg",""],["assertText","(page text)","Invalid username or password."]],
  cart:[["goto","shop",""],["click","addShoes",""],["click","addBag",""],["click","cartLink",""],["assertText","(page text)","Total: ₹3,398"],["click","checkoutBtn",""],["assertText","(page text)","Order placed"]]
};
$("loadPreset").onclick=function(){
  var p=$("presetSel").value;
  if(!p){$("error").textContent="Choose a preset first.";return;}
  $("error").textContent="";
  steps=PRESETS[p].map(function(s){return{action:s[0],target:s[1],value:s[2]};});
  save();renderSteps();
};
$("runBtn").onclick=function(){
  if(!steps.length){$("error").textContent="Add at least one step (or load a preset) before running.";return;}
  $("error").textContent="";resetSite();
  var btn=$("runBtn");btn.disabled=true;
  var lines=["$ run "+steps.length+" steps against mock-shop.test (simulation)"],passed=0,i=0;
  $("log").textContent=lines.join("\n");
  function next(){
    if(i>=steps.length){
      lines.push("— finished: "+passed+"/"+steps.length+" passed");
      $("log").innerHTML=lines.map(function(l){return esc(l).replace(/PASS/g,'<span class="pass">PASS</span>').replace(/FAIL/g,'<span class="fail">FAIL</span>');}).join("\n");
      $("summary").textContent=passed===steps.length?"All "+steps.length+" steps passed.":""+passed+" of "+steps.length+" steps passed — check FAIL lines in the log.";
      btn.disabled=false;return;
    }
    var s=steps[i],res=execStep(s);
    if(res.ok)passed++;
    lines.push((res.ok?"PASS":"FAIL")+"  step "+(i+1)+" ["+stepLabel(s)+"] — "+res.msg);
    $("log").innerHTML=lines.map(function(l){return esc(l).replace(/PASS/g,'<span class="pass">PASS</span>').replace(/FAIL/g,'<span class="fail">FAIL</span>');}).join("\n");
    i++;setTimeout(next,220);
  }
  next();
};
renderSteps();resetSite();
