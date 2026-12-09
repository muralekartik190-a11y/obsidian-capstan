import { CleavagePlane } from './hazards.js';

export function createLevel(level = 1) {
  const base = {
    start: { x: 785, y: 360 },
    capstan: { x: 132, y: 355 },
    dock: { x: 176, y: 356, width: 168, height: 102 },
    target: { x: 176, y: 356, width: 138, height: 70, requiredSpeed: 13, settleTime: 1.1 },
    platforms: [
      { id: 'station', left: 22, right: 246, top: 388 },
      { id: 'quay', left: 88, right: 267, top: 288 },
    ],
    ladder: { x: 244, top: 288, bottom: 388 },
    hazards: [],
  };
  if (level === 1) return base;
  if (level === 2) return { ...base,
    start: { x: 850, y: 360 },
    capstan: { x: 132, y: 355 },
    capstans: [{ x: 132, y: 355 }, { x: 430, y: 395 }, { x: 690, y: 350 }],
    anchors: [{ x: 160, y: 356 }, { x: 458, y: 395 }, { x: 718, y: 350 }],
    target: { x: 170, y: 356, width: 138, height: 84, requiredSpeed: 10, settleTime: 1.4 },
  };
  if (level === 3) return { ...base,
    start: { x: 900, y: 370 },
    capstan: { x: 132, y: 355 },
    capstans: [{x:132,y:355},{x:470,y:395},{x:760,y:350}],
    anchors: [{x:160,y:356},{x:498,y:395},{x:788,y:350}],
    target: {x:150,y:356,width:138,height:64,requiredSpeed:8,settleTime:1.5},
  };
  if (level === 4) return { ...base, start:{x:900,y:370}, capstan:{x:132,y:355},
    capstans:[{x:132,y:355},{x:470,y:395},{x:760,y:350}], anchors:[{x:160,y:356},{x:498,y:395},{x:788,y:350}],
    target:{x:150,y:356,width:138,height:64,requiredSpeed:8,settleTime:1.5},
    hazards:[new CleavagePlane(590,360,112,76,0),new CleavagePlane(330,390,96,65,9)],
  };
  if (level === 5) return { ...base, start:{x:930,y:370}, capstan:{x:132,y:355},
    capstans:[{x:132,y:355},{x:455,y:395},{x:770,y:350}], anchors:[{x:160,y:356},{x:483,y:395},{x:798,y:350}],
    targets:[{x:520,y:360,width:150,height:76,requiredSpeed:13,settleTime:1.0},{x:145,y:356,width:140,height:64,requiredSpeed:9,settleTime:1.4}],
    target:{x:520,y:360,width:150,height:76,requiredSpeed:13,settleTime:1.0},
    hazards:[new CleavagePlane(650,360,100,70,0),new CleavagePlane(360,390,90,64,8),new CleavagePlane(800,400,75,60,13)],
  };
  return { ...base, start:{x:900,y:370}, capstan:{x:132,y:355},
    capstans:[{x:132,y:355},{x:470,y:395},{x:760,y:350}], anchors:[{x:160,y:356},{x:498,y:395},{x:788,y:350}],
    target:{x:150,y:356,width:78,height:54,requiredSpeed:8,settleTime:1.5},
    hazards:[new CleavagePlane(590,360,112,76,0),new CleavagePlane(330,390,96,65,9)],
  };
}
