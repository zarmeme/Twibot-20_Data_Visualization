let table;
let stripes = [];
let stripeH;

let scrollY = 0;
let targetScroll = 0;
let currentPage = 0;
let isScrolling = false;

let introImg;

let phoneW = 390;
let phoneH = 844;

// Quiz state
let showQuiz = false;
let showMessage = false;
let currentProfile = null;
let quizData = [];

function preload() {
  table = loadTable("Twibot_Interactive.csv", "csv", "header");
  introImg = loadImage("phoneIntroImg.png");
}

function setup() {
  createCanvas(800, 900);
  noStroke();
  textAlign(LEFT, TOP);
  textSize(12);

  let scores = [0, 1, 2, 3, 4, 5];
  let freqs  = [75, 0, 14, 6, 5, 0];

  for (let i = 0; i < scores.length; i++) {
    for (let j = 0; j < freqs[i]; j++) {
      stripes.push(scores[i]);
    }
  }

  shuffle(stripes, true);
  stripeH = phoneH / stripes.length;
  
  // Setup quiz data from CSV
  quizData = [];
  for (let i = 0; i < table.getRowCount(); i++) {
    let row = table.getRow(i);
    quizData.push({
      screen_name: "@" + row.getString('profile_screen_name'),
      description: row.getString('profile_description'),
      followers: row.getNum('profile_followers_count'),
      following: row.getNum('profile_friends_count'),
      tweets: row.getNum('tweet_count'),
      age: row.getString('profile_age')
    });
  }
}

function mouseWheel(event) {
  if (isScrolling || showQuiz || showMessage) return;
  isScrolling = true;

  if (event.delta > 0) {
    currentPage = min(2, currentPage + 1);
  } else {
    currentPage = max(0, currentPage - 1);
  }

  targetScroll = currentPage * phoneH;
}

function mousePressed() {
  let phoneX = (width - phoneW) / 2;
  let phoneY = (height - phoneH) / 2;
  
  if (showMessage) {
    // Click anywhere to close message
    showMessage = false;
    showQuiz = false;
    return;
  }
  
  if (showQuiz) {
    handleQuizClick(phoneX, phoneY);
    return;
  }
  
  // Check if clicking RE-EVALUATE button
  let qOffset = phoneH * 2 - scrollY;
  let btnX = phoneX + 50;
  let btnY = phoneY + qOffset + 650;
  let btnW = phoneW - 100;
  let btnH = 74;
  
  if (mouseX > btnX && mouseX < btnX + btnW &&
      mouseY > btnY && mouseY < btnY + btnH &&
      currentPage === 2) {
    showQuiz = true;
    showMessage = false;
    // Pick random profile
    currentProfile = random(quizData);
  }
}

function handleQuizClick(phoneX, phoneY) {
  // Calculate card position (same as in drawQuiz)
  let cardW = 330;
  let cardH = 570;
  let cardX = phoneX + (phoneW - cardW) / 2;
  let cardY = phoneY + (phoneH - cardH) / 2;
  
  // Trust button
  let btnY = cardY + cardH - 80;
  let trustX = cardX + 25;
  let trustY = btnY;
  let trustW = 120;
  let trustH = 50;
  
  // Doubt button
  let doubtX = cardX + 185;
  let doubtY = btnY;
  let doubtW = 120;
  let doubtH = 50;
  
  if (mouseX > trustX && mouseX < trustX + trustW &&
      mouseY > trustY && mouseY < trustY + trustH) {
    showMessage = true;
  } else if (mouseX > doubtX && mouseX < doubtX + doubtW &&
             mouseY > doubtY && mouseY < doubtY + doubtH) {
    showMessage = true;
  }
  
  // Close button (X) - centered circle at top right
  let closeX = cardX + cardW - 30;
  let closeY = cardY + 30;
  let closeRadius = 15;
  
  let distance = dist(mouseX, mouseY, closeX, closeY);
  if (distance < closeRadius) {
    showQuiz = false;
  }
}

function draw() {
  background(240);

  // snap scroll
  scrollY = lerp(scrollY, targetScroll, 0.15);
  if (abs(scrollY - targetScroll) < 1) {
    scrollY = targetScroll;
    isScrolling = false;
  }

  let phoneX = (width - phoneW) / 2;
  let phoneY = (height - phoneH) / 2;

  // phone body
  fill(20);
  rect(phoneX - 10, phoneY - 10, phoneW + 20, phoneH + 20, 40);

  // phone screen
  fill(255);
  rect(phoneX, phoneY, phoneW, phoneH, 30);

  // --- MAIN CONTENT (CLIPPED) ---
  push();
  translate(phoneX, phoneY);

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.roundRect(0, 0, phoneW, phoneH, 30);
  drawingContext.clip();

  translate(0, -scrollY);

  // PAGE 1 — INTRO IMAGE
  let scale = 1.14;
  let padding = 37;

  let imgW = phoneW * scale;
  let imgH = phoneH * scale;

  let imgX = (phoneW - imgW) / 2;
  let imgY = (phoneH - imgH) / 2 + padding;
  let drawH = imgH - padding * 2;

  image(introImg, imgX, imgY, imgW, drawH);
    
  // ---- OVERLAY BADGE ON SCREEN 1 ----
  push();
  let badgeW = phoneW * 0.80;
  let badgeH = 70;
  let badgeX = (phoneW - badgeW) / 2;
  let badgeY = phoneH - 150;

  fill('#EEF2F3');
  strokeWeight(0.3);
  stroke(200);
  rect(badgeX-20, badgeY+21, badgeW-20, badgeH-18, 60);

  noStroke();
  fill("#656565");
  textAlign(CENTER, CENTER);
  textSize(16);
  textStyle(BOLD);
  text("Scroll to see the data of your feed.", badgeX-30 + badgeW/2, badgeY+12 + badgeH/2);
  pop();

  // PAGE 2 — VISUALIZATION
  let vizOffset = phoneH;

  for (let i = 0; i < stripes.length; i++) {
    fill(scoreColor(stripes[i]));
    rect(0, vizOffset + i * stripeH, phoneW, stripeH);

    stroke(255, 255, 255, 30);
    strokeWeight(1);
    line(0, vizOffset + (i + 1) * stripeH, phoneW, vizOffset + (i + 1) * stripeH);
    noStroke();
  }

  // PAGE 3 — QUESTIONS
  let qOffset = phoneH * 2;

  for (let i = 0; i < phoneH; i++) {
    let inter = map(i, 0, phoneH, 0, 1);
    let c = lerpColor(color('#f7f9fa'), color('#e8f5f7'), inter);
    stroke(c);
    line(0, qOffset + i, phoneW, qOffset + i);
  }
  noStroke();

  fill('#FFA600');
  rect(0, qOffset + 0, phoneW, 80);
  
  fill('#007191');
  rect(0, qOffset + 80, phoneW, 10);

  fill('#303234');
  textAlign(LEFT, TOP);
  textSize(26);
  textStyle(BOLD);
  text("NOW THAT YOU HAVE SEEN", 17, qOffset + 150);
  text("THE DATA OF YOUR FEED", 34, qOffset + 180);

  textStyle(NORMAL);
  textSize(20);

  fill('#007191');
  ellipse(45, qOffset + 280, 20, 20);
  fill('#5A5A5A');
  text("How many accounts that you", 70, qOffset + 258);
  text("interact with might be bots?", 70, qOffset + 285);

  fill('#50ad9f');
  ellipse(45, qOffset + 398, 20, 20);
  fill('#5A5A5A');
  text("What if bots are shaping the", 70, qOffset + 378);
  text("conversations that you see?", 70, qOffset + 405);

  fill('#ffa600');
  ellipse(45, qOffset + 510, 20, 20);
  fill('#5A5A5A');
  text("Authenticity is not binary,", 70, qOffset + 488);
  text("It is a gradient.", 70, qOffset + 515);

  fill('#007191');
  rect(0, qOffset + 760, phoneW, 10);
  
  fill('#FFA600');
  rect(0, qOffset + 770, phoneW, 74);
  
  fill('#007191');
  rect(50, qOffset+650 , phoneW-100, 74, 50);
  
  textAlign(CENTER, CENTER);
  textSize(20);
  textStyle(BOLD);
  fill('#E0E0E0');
  text("RE-EVALUATE TRUST", phoneW/2, qOffset + 687);

  drawingContext.restore();
  pop();

  // --- OVERLAY: HIGHLIGHT + TOOLTIP ---
  if (!showQuiz && !showMessage) {
    push();
    drawingContext.save();
    drawingContext.beginPath();
    drawingContext.roundRect(phoneX, phoneY, phoneW, phoneH, 30);
    drawingContext.clip();

    drawHoverHighlightGlobal(phoneX, phoneY);
    drawTooltipGlobal(phoneX, phoneY);

    drawingContext.restore();
    pop();
  }
  
  // --- QUIZ OVERLAY ---
  if (showQuiz && !showMessage) {
    drawQuiz(phoneX, phoneY);
  }
  
  // --- MESSAGE OVERLAY ---
  if (showMessage) {
    drawMessage(phoneX, phoneY);
  }
}

function drawQuiz(phoneX, phoneY) {
  // Dim background - clipped to phone screen only
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.roundRect(phoneX, phoneY, phoneW, phoneH, 30);
  drawingContext.clip();
  
  fill(0, 0, 0, 230);
  noStroke();
  rect(phoneX, phoneY, phoneW, phoneH);
  
  drawingContext.restore();
  
  // Card dimensions
  let cardW = 330;
  let cardH = 570;
  let cardX = phoneX + (phoneW - cardW) / 2;
  let cardY = phoneY + (phoneH - cardH) / 2;
  
  // Card background
  fill('#F1F8F9');
  stroke('#FFA600');
  strokeWeight(8);
  rect(cardX, cardY, cardW, cardH, 20);
  noStroke();
  
  // Header bar
  fill('#FFA600');
  rect(cardX, cardY, cardW, 60, 20, 20, 0, 0);

  fill(40);
  textAlign(CENTER, CENTER);
  textSize(20);
  textStyle(BOLD);
  text("GREY ZONE FORENSICS", cardX-10 + cardW/2, cardY + 30);

  // Close button
  fill(255);
  ellipse(cardX + cardW - 30, cardY + 30, 30, 30);
  fill(40);
  textSize(20);
  text("×", cardX + cardW - 30, cardY + 30);

  // ===== PROFILE NAME =====
  textAlign(LEFT, TOP);
  fill(40);
  textStyle(BOLD);
  textSize(28);
  text(currentProfile.screen_name, cardX + 20, cardY + 90);

  // ===== DESCRIPTION HEADER =====
  fill(40);
  textStyle(BOLD);
  textSize(16);
  text("Profile Description:", cardX + 20, cardY + 140);

  // ===== DESCRIPTION BODY =====
  textStyle(NORMAL);
  textSize(16);
  fill(60);

  let descY = cardY + 160;
  let descLines = splitTextToLines(currentProfile.description, cardW - 40);
  for (let line of descLines) {
    text(line, cardX + 20, descY);
    descY += 25;
  }

  // Add spacing before stats
  descY += 10;

  // ===== STATS — HEADINGS BOLD, VALUES NORMAL =====

  let statLabelSize = 17;
  let statValueSize = 16;

  // Followers
  textStyle(BOLD);
  textSize(statLabelSize);
  fill(40);
  text("Followers:", cardX + 20, descY);

  textStyle(NORMAL);
  textSize(statValueSize);
  text(currentProfile.followers, cardX + 150, descY);
  descY += 26;

  // Following
  textStyle(BOLD);
  textSize(statLabelSize);
  text("Following:", cardX + 20, descY);

  textStyle(NORMAL);
  textSize(statValueSize);
  text(currentProfile.following, cardX + 150, descY);
  descY += 26;

  // Tweets
  textStyle(BOLD);
  textSize(statLabelSize);
  text("Tweets:", cardX + 20, descY);

  textStyle(NORMAL);
  textSize(statValueSize);
  text(currentProfile.tweets, cardX + 150, descY);
  descY += 26;

  // Account Age
  textStyle(BOLD);
  textSize(statLabelSize);
  text("Account Age:", cardX + 20, descY);

  textStyle(NORMAL);
  textSize(statValueSize);
  text(currentProfile.age, cardX + 150, descY);
  descY += 40;

  // ===== QUESTION =====

  textAlign(CENTER, TOP);
  textStyle(BOLD);
  textSize(18);
  fill(40);
  text("This profile lies in the Gray Zone.", cardX + cardW/2, descY + 70);
  text("Is it Human or Bot?", cardX + cardW/2, descY + 100);

  // ===== buttons =====
  let btnY = cardY + cardH - 80;

  // Trust
  fill('#4CAF50');
  rect(cardX + 25, btnY, 120, 50, 25);
  fill(255);
  textSize(18);
  textStyle(BOLD);
  text("TRUST", cardX + 85, btnY + 17);

  // Doubt
  fill('#EF5350');
  rect(cardX + 185, btnY, 120, 50, 25);
  fill(255);
  text("DOUBT", cardX + 245, btnY + 17);
}


function drawMessage(phoneX, phoneY) {
  // Dim background - clipped to phone screen only
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.roundRect(phoneX, phoneY, phoneW, phoneH, 30);
  drawingContext.clip();
  
  fill(0, 0, 0, 230);
  noStroke();
  rect(phoneX, phoneY, phoneW, phoneH);
  
  drawingContext.restore();
  
  // Message card (drawn outside clip so it appears on top)
  let cardW = 330;
  let cardH = 280;
  let cardX = phoneX + (phoneW - cardW) / 2;
  let cardY = phoneY + (phoneH - cardH) / 2;
  
  // Card background
  fill('#F1F8F9');
  stroke('#007191');
  strokeWeight(8);
  rect(cardX, cardY, cardW, cardH, 20);
  noStroke();
  
  // Icon/Visual element
  fill('#FFA600');
  ellipse(cardX + cardW/2, cardY + 70, 80, 80);
  
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(40);
  textStyle(NORMAL);
  text("⚠", cardX + cardW/2, cardY + 70);
  
  // Message
  fill(40);
  textSize(20);
  textStyle(BOLD);
  text("Authenticity is rarely certain", cardX + cardW/2, cardY + 150);
  
  textSize(18);
  textStyle(NORMAL);
  fill(80);
  text("Treat ambiguity with skepticism", cardX + cardW/2, cardY + 180);
  
  // Close instruction
  fill(150);
  textSize(12);
  textStyle(ITALIC);
  text("Click anywhere to return to feed", cardX + cardW/2, cardY + cardH - 20);
}

function splitTextToLines(txt, maxW) {
  let words = txt.split(' ');
  let lines = [];
  let currentLine = '';
  
  //textSize(12);
  for (let word of words) {
    let testLine = currentLine + (currentLine ? ' ' : '') + word;
    if (textWidth(testLine) > maxW && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function drawHoverHighlightGlobal(phoneX, phoneY) {
  let vizTop = phoneY + (phoneH - scrollY);
  let vizBottom = vizTop + phoneH;

  if (mouseX < phoneX || mouseX >= phoneX + phoneW) return;
  if (mouseY < vizTop || mouseY >= vizBottom) return;

  let stripeY = mouseY - vizTop;
  let hoveredIndex = floor(stripeY / stripeH);
  if (hoveredIndex < 0 || hoveredIndex >= stripes.length) return;

  let stripeTop = vizTop + hoveredIndex * stripeH;

  fill(255, 255, 255, 100);
  noStroke();
  rect(phoneX, stripeTop, phoneW, stripeH);
}

function drawTooltipGlobal(phoneX, phoneY) {
  let vizTop = phoneY + (phoneH - scrollY);
  let vizBottom = vizTop + phoneH;

  if (mouseX < phoneX || mouseX >= phoneX + phoneW) return;
  if (mouseY < vizTop || mouseY >= vizBottom) return;

  let stripeY = mouseY - vizTop;
  let hoveredIndex = floor(stripeY / stripeH);
  if (hoveredIndex < 0 || hoveredIndex >= stripes.length) return;

  let val = stripes[hoveredIndex];

  let tooltipW = 93;
  let tooltipH = 42;

  let tx = mouseX + 10;
  let ty = mouseY + 10;

  if (stripeY > phoneH / 2) {
    ty = mouseY - tooltipH - 10;
  }

  tx = constrain(tx, phoneX + 10, phoneX + phoneW - tooltipW - 10);
  ty = constrain(ty, phoneY + 10, phoneY + phoneH - tooltipH - 10);

  fill(0, 180);
  noStroke();
  rect(tx, ty, tooltipW, tooltipH, 6);

  fill(255);
  textAlign(LEFT, TOP);
  textSize(12);
  text("Bot Score: " + val, tx + 8, ty + 8);

  textSize(10);
  fill(200);
  text(getScoreDescription(val), tx + 8, ty + 24);
}

function scoreColor(s) {
  if (s === 0) return color('#007191');
  if (s === 2) return color('#50ad9f');
  if (s === 3) return color('#ffa600');
  if (s === 4) return color('#ef5675');
  return color('#cccccc');
}

function getScoreDescription(s) {
  if (s === 0) return "Very likely human";
  if (s === 2) return "Possibly human";
  if (s === 3) return "Unclear";
  if (s === 4) return "Likely bot";
  if (s === 5) return "Very likely bot";
  return "Unknown";
}