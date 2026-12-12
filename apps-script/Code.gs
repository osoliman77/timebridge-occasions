// Google Apps Script web app. Deploy > New deployment > Web app (Execute as: Me, Access: Anyone). Paste the URL into ENDPOINT in index.html.
// Emails go to the account that owns the script.
function doGet(e){
  var n = parseInt(PropertiesService.getScriptProperties().getProperty("fulfilled_count")||"0",10)||0;
  return ContentService.createTextOutput(JSON.stringify({count:n})).setMimeType(ContentService.MimeType.JSON);
}
function doPost(e){
  var d = JSON.parse(e.postData.contents);
  var OWNER = Session.getEffectiveUser().getEmail();
  var rows, subject, attachments = [];
  function row(k,v){ return "<tr><td style='padding:6px 10px;border:1px solid #ddd;background:#f7f2e8'><b>"+k+"</b></td><td style='padding:6px 10px;border:1px solid #ddd'>"+String(v==null||v===""?"-":v).replace(/</g,"&lt;").replace(/\n/g,"<br>")+"</td></tr>"; }
  if (d.type === "deposit_paid_claim"){
    subject = "Deposit claimed PAID - " + d.requesterName + " (" + d.downPayment + " " + d.currency + ")";
    rows = [["Requester",d.requesterName],["Email",d.requesterEmail],["WhatsApp",d.requesterWhatsApp],["Deposit claimed",d.downPayment+" "+d.currency],["Order total",d.estimatedTotal+" "+d.currency],["For",(d.recipients||[]).join(" + ")],["Occasion",d.occasion],["Song style",d.musicStyle],["Video style",d.videoStyle],["Reply by",d.preferredReply],["Claimed at",d.claimedAt],["Action","Verify the payment in Paymob using the phone number above."]];
  } else {
    subject = "New occasional video request";
    rows = [["Submitted at",d.submittedAt],["Page language",d.pageLanguage],
      ["Requester name",d.requesterName],["Requester email",d.requesterEmail],["Requester WhatsApp",d.requesterWhatsApp],["Reply by",d.preferredReply],
      ["Dedicated to",(d.recipients||[]).join(" + ")],["Number of people",d.personCount],["Occasion",d.occasion],
      ["Special comments / text",d.notes],
      ["Song wanted",d.wantSong?"YES":"No"],["Song language",d.songLanguage],["Lyrics mode",d.lyricsMode],["Customer lyrics (exact pronunciation as written)",d.customerLyrics],["Music style",d.musicStyle ? d.musicStyle+" / "+d.musicStyleAr : ""],
      ["Video wanted",d.wantVideo?"YES":"No"],["Video length",d.videoLength],["Video style",d.videoStyle ? d.videoStyle+" / "+d.videoStyleAr+" - "+d.videoStyleDescription : ""],
      ["Order total",d.estimatedTotal+" "+d.currency],["Deposit required",d.downPayment+" "+d.currency],["Remaining after deposit",d.remainingBalance+" "+d.currency],["Deposit link",d.depositLink],
      ["Photos attached",d.photoCount],["Reference images",(d.refs||[]).map(function(r,i){return (i+1)+") "+r.name+" - "+r.description}).join("  |  ")],["Timezone",d.timezone],["Page",d.pageUrl],["Browser",d.userAgent]];
    (d.photos||[]).forEach(function(p,i){
      if(!p) return;
      var b = Utilities.base64Decode(String(p.data).split(",")[1]);
      attachments.push(Utilities.newBlob(b,"image/jpeg",(i+1)+"-"+(p.name||"photo.jpg")));
    });
  }
  var html = "<div dir='ltr' style='font-family:Arial'><h2>"+subject+"</h2><table style='border-collapse:collapse'>"+rows.map(function(r){return row(r[0],r[1])}).join("")+"</table></div>";
  (d.refs||[]).forEach(function(r,i){var b=Utilities.base64Decode(String(r.data).split(",")[1]);attachments.push(Utilities.newBlob(b,"image/jpeg","ref"+(i+1)+"-"+(r.name||"ref").replace(/[^\w\u0600-\u06FF-]+/g,"_")+".jpg"))});
  var opts = {htmlBody: html, attachments: attachments, name: "Time Bridge Orders"};
  if (d.requesterEmail) opts.replyTo = d.requesterEmail;
  MailApp.sendEmail(OWNER, subject, JSON.stringify(d,function(k,v){return (k==="photos"||k==="data")?undefined:v},2), opts);
  if (d.type === "new_order") { var sp = PropertiesService.getScriptProperties(); sp.setProperty("fulfilled_count", String((parseInt(sp.getProperty("fulfilled_count")||"0",10)||0)+1)); }
  return ContentService.createTextOutput("ok");
}
