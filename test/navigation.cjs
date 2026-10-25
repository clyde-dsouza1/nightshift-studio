// Drive the actual visible Undertow menu. No hidden sidebar controls or provider calls.
const exact=(page,role,name)=>page.getByRole(role,{name,exact:true});
exports.ready=async page=>{await exact(page,'button','Open studio menu').waitFor();};
exports.open=async page=>{
 await exports.ready(page);
 if(!await page.locator('#studio-menu').evaluate(el=>el.matches(':popover-open')))await exact(page,'button','Open studio menu').click();
 if(!await page.locator('#studio-menu').evaluate(el=>el.classList.contains('branch-main')))await exact(page,'menuitem','Back to main menu').click();
};
exports.tools=async page=>{await exports.open(page);await exact(page,'menuitem','All tools & controls').click();};
exports.appearance=async page=>{await exports.tools(page);await exact(page,'menuitem','Appearance & themes').click();};
exports.talkTo=async(page,name)=>{await exports.open(page);await exact(page,'menuitem','Talk to someone').click();await exact(page,'menuitem','Talk to '+name).click();await exact(page,'textbox','Message '+name).waitFor();};
exports.go=async(page,label)=>{
 const main=['Personal chat',"Aki's desk",'Studio notebook','Studio Room','Project library'];
 if(main.includes(label)){await exports.open(page);await exact(page,'menuitem',label==="Aki's desk"?'Personal chat':label).click();}
 else{await exports.tools(page);await exact(page,'menuitem',label).click();}
};
exports.control=async(page,label)=>{await exports.tools(page);const escaped=label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');await page.getByRole('menuitemcheckbox',{name:new RegExp('^'+escaped)}).click();if(await page.locator('#studio-menu').evaluate(el=>el.matches(':popover-open')))await page.keyboard.press('Escape');if(await page.locator('#studio-menu').evaluate(el=>el.matches(':popover-open')))await page.keyboard.press('Escape');};
exports.theme=async(page,label)=>{await exports.appearance(page);const escaped=label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');await page.getByRole('menuitemradio',{name:new RegExp('^'+escaped)}).click();};
