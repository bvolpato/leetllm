import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {ranges} from './parts.mjs'
import assert from 'node:assert/strict'

const work=process.argv[2] ?? "."
const inspect=file=>JSON.parse(execFileSync('ffprobe', [
  '-v','error','-select_streams','v:0','-show_entries',
  'stream=codec_name,nb_frames,width,height,avg_frame_rate,time_base:packet=pts,dts',
  '-of','json',file],{maxBuffer:8e6}))
function check(file,count){
  const {streams,packets}=inspect(file)
  const s=streams[0]
  assert.equal(s.codec_name,'h264')
  assert.equal(+s.nb_frames,count)
  assert.equal(s.width,1920)
  assert.equal(s.height,1080)
  assert.equal(s.time_base,'1/15360')
  const pts=packets.map(p=>p.pts).sort((a,b)=>a-b)
  assert.equal(pts.length,count)
  assert(pts.every((p,n)=>p===n*512),file+' has irregular presentation times.')
  return {s,packets}
}
let total=0
const list=[]
for(const [id,[a,b]] of Object.entries(ranges)){
  assert.equal(a,total)
  const file='parts/'+id+'/'+id+'.mp4'
  check(join(work,file),b-a)
  list.push("file '"+file+"'",'duration '+((b-a)/30).toFixed(8))
  total=b
}
const concat=join(work,'concat.txt')
writeFileSync(concat,list.join('\n')+'\n')
mkdirSync('dist',{recursive:true})
const tmp='dist/transformer-3-working.mp4',final='dist/transformer-3-final.mp4'
execFileSync('ffmpeg',[
  '-v','error','-y','-f','concat','-safe','0','-i',concat,'-i','narration.wav',
  '-map','0:v:0','-map','1:a:0','-map_chapters','-1','-map_metadata','-1',
  '-c:v','copy','-c:a','aac','-aac_pns','0','-b:a','512k',
  '-movie_timescale','48000','-movflags','+faststart',tmp
])
const {s,packets}=check(tmp,total)
assert.equal(s.avg_frame_rate,'30/1')
assert(packets.every((p,i)=>p.dts<=p.pts&&(!i||p.dts>packets[i-1].dts)))
renameSync(tmp,final)
console.log('Joined',total,'frames at',s.avg_frame_rate)
