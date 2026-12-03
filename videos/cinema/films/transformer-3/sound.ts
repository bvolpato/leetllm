import {when} from './view'
import {word,b} from './time'
import source from './hook-marks.json'

export function sounds(id:string):[number,string,number][] {
  const turns:[number,string,number][]=[
    [word('start',1,'Comedian'),'warm',.18],[when.light,'ignite',0],
    [when.arc,'wire',.1],[when.send+1.3,'arrival',.22],
    [when.dial,'switch',-.2],[when.turn+.36,'turn',-.2],
    [when.bright,'raise',.2],[when.dim,'lower',.2],
    [b('feed',5)+.62,'pour',0],[when.climb,'rise',0],
    [b('repeat',2)+2.68,'arrival',.32],[b('repeat',3)+1.4,'pour',0],
    [word('read',1,'Hood'),'sign',.2],[word('read',2,'keep'),'rise',0],
    [word('read',3,'Williams'),'gold',.22],[word('read',4,'writes'),'right2',.2],
    [when.other,'switch',.18],[when.newarc+2.4,'arrival',.2],
    [when.again+.17,'turn',-.2],[when.barely+.27,'switch',-.2],
    [word('swap',8,'Hood'),'right2',.24],
    [word('end',0,'Attention')+1.37,'arrival',.29],
    [b('end',1)+.57,'pour',0],[word('end',2,'joins'),'blockland',.32],
    [b('end',3)+.5,'gold',0]
  ]
  return id==='hook'?source.marks.filter(m=>m.scene==='hook'&&m.time<36.3).map(m=>[m.time,m.name,m.x??0]):turns
}
