let handPose;
let video;
let hands = [];
let palmCenter;
let handDetected = false;
let drawWidth, drawHeight, offsetX, offsetY;
let videoOffsetX = 0;
let videoOffsetY = 0;
let videoScale = 1;
let firefliesArr = [];
let fireflyAmount = 10;
let fistDetected = false;
let popSound
let hit = false


function preload() {
  // Load the handPose model
  handPose = ml5.handPose();
  popSound = loadSound('assets/bubble-pop-06-351337.mp3')
}

// get hand results
function gotHands(results) {
  hands = results;

  if (results.length > 0) {
    handDetected = true;

    let hand = results[0];
    let wrist = hand.keypoints[0];
    let middleFingerMCP = hand.keypoints[9];
    let middleTip = hand.keypoints[12];
    let indexTip = hand.keypoints[8];

    //finding palm center (in video coordinates)
    let palmCenterX = (wrist.x + middleFingerMCP.x) / 2;
    let palmCenterY = (wrist.y + middleFingerMCP.y) / 2;

    // Transform to canvas coordinates
    palmCenter = {
      x: palmCenterX * videoScale + videoOffsetX,
      y: palmCenterY * videoScale + videoOffsetY,
    };

    //detect fist
    let detectRegion = 80; //pixel distance that would be used to evaluate

    let middleToWristDist = dist(middleTip.x, indexTip.y, wrist.x, wrist.y);
    let indexToWristDist = dist(indexTip.x, indexTip.y, wrist.x, wrist.y);

    let avgDistance = (middleToWristDist + indexToWristDist) / 2;
    if (avgDistance < detectRegion) {
      fistDetected = true;
      console.log("fisted!!");
    }
  } 
  else {
    handDetected = false;
    palmCenter = null;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

class Fireflies {
  constructor() {
    this.x = random(0, width);
    this.y = random(0, height);
    this.xV = random(-2, 2);
    this.yV = random(-2, 2);
    this.radius = random(20, 40);
    this.glowRadius = random(24, 42);
    this.state = "wandering";
    this.trailSegments = random(4, 10)
    this.trailArrX = []
    this.trailArrY = []
    this.hasCollided = false;

  }

  display() {
    circle(this.x, this.y, this.radius);
    noStroke()
    drawingContext.shadowBlur = 48;
    drawingContext.shadowColor = color("#dfee13ff");
  }

  move() {
    if (this.state === "wandering") {
      this.x += this.xV;
      this.y += this.yV;

      if (this.x > width + 100) {
        this.xV = -this.xV;
      }
      if (this.y > height + 100) {
        this.xV = -this.xV;
      }
      if (this.x < 0) {
        this.xV = -this.xV;
      }
      if (this.y < 0) {
        this.yV = -this.ysV;
      }
    }

    if (this.state === "grouping"){
    if(palmCenter) {
    let xVcenter = palmCenter.x - this.x
        let yVcenter = palmCenter.y - this.y

        this.xV = xVcenter * 0.01
        this.yV = yVcenter * 0.01

        this.x += this.xV
        this.y += this.yV
    }  
    }
  }

}

function setup() {
  createCanvas(windowWidth, windowHeight);

  video = createCapture(VIDEO);
  userStartAudio();

  // start detecting hands from the webcam video
  handPose.detectStart(video, gotHands);

  for (let i = 0; i < fireflyAmount; i++) {
    firefliesArr.push(new Fireflies());
  }

  // console.log(firefliesArr);
}

function draw() {
  let videoAspect = video.width / video.height;
  let canvasAspect = width / height;

  if (canvasAspect > videoAspect) {
    // Canvas is wider than video - fit to width
    drawWidth = width;
    drawHeight = width / videoAspect;
    offsetX = 0;
    offsetY = (height - drawHeight) / 2;
  } else {
    // Canvas is taller than video - fit to height
    drawHeight = height;
    drawWidth = height * videoAspect;
    offsetX = (width - drawWidth) / 2;
    offsetY = 0;
  }

  // Store transformation values for coordinate mapping
  videoOffsetX = offsetX;
  videoOffsetY = offsetY;
  videoScale = drawWidth / video.width;

  // Draw the video with cover effect
  image(video, offsetX, offsetY, drawWidth, drawHeight);

  let ellipseX = windowWidth/4, ellipseY = windowHeight/4
  let ellipseXv = 4, ellipseYv = 4
  
  fill("#333051ff")
  rect(0,0,width,height)


  push()
  fill("#f8f819ff")
  ellipse(ellipseX, ellipseY, 200)
  pop()
  ellipseX += ellipseXv 
  ellipseY += ellipseYv

  // let fireflies = new Fireflies();
  // fireflies.display();

if(fistDetected ) {
 for (let i = 0; i < fireflyAmount; i++) {
    firefliesArr[i].state = "grouping"
    firefliesArr[i].display();
    firefliesArr[i].move();
  }
} else {
for (let i = 0; i < fireflyAmount; i++) {
    firefliesArr[i].state === "wandering"
    firefliesArr[i].display();
    firefliesArr[i].move();

  }
}

  if (palmCenter) {
    fill("#b3df20ff");
    circle(palmCenter.x, palmCenter.y, 60);
    noStroke(); 
    //   console.log(palmCenter)

    for(let i = 0; i < fireflyAmount; i++){
    //if firefly and palm center circle collide
    // play sound

      hit = collideCircleCircle(palmCenter.x, palmCenter.y, 60, firefliesArr[i].x, firefliesArr[i].y, firefliesArr[i].radius)
      console.log(hit)
      if(hit && !firefliesArr[i].hasCollided){
        textSize(40)
        text('game over', width/2, height/2)
        popSound.play()
        firefliesArr[i].hasCollided = true
        firefliesArr.splice(i, 1) // Remove 1 element at index i
      }
    }
  
  }
}
