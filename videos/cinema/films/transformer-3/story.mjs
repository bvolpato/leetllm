import {readFileSync,writeFileSync} from 'node:fs'
const read = file => JSON.parse(readFileSync('../transformer-2/'+file+'.json'))
const save = (file, data) => writeFileSync(file+'.json',JSON.stringify(data,null,2)+'\n')
const old = read('script')
const scenes = [{...old.scenes[0],beats:old.scenes[0].beats.slice(0,5)}]
const scene = (id,title,lines) => scenes.push({id,title,beats:lines.map(([say,hold])=>({say,hold}))})
scene('start','What goes into a layer?',[
  ['Which word helped you guess Williams?',2.4],
  ['Comedian. How can that clue reach Robin?',1.1],
  ['Here, each word is one piece of text, called a token.',0.6],
  ['Each token starts with a list of numbers for the word and its place in the sentence.',0.7],
  ["We'll draw the list as a panel of lights. Bigger number, brighter light.",1.0],
  ["The next word comes after Robin. So watch Robin's panel. So far, it has no clue that Robin is a comedian.",0.7]
])
scene('attention','Attention brings in a clue',[
  ['On the first floor, two things happen.',0.65],
  ['First, look across the row. Robin can draw information from the words so far.',0.65],
  ['The model works out how much to take from each. This step is called attention.',0.8],
  ["Follow this beam. Information from comedian gets mixed into Robin's numbers.",1.1],
  ["Now cover the other words. Is the clue gone?",2.3],
  ["The clue is still there. It has already changed Robin's pattern of lights.",0.8]
])
scene('feed','Feed-forward changes one panel',[
  ['The second step works on this panel alone. It’s called the feed-forward network.',0.7],
  ['Think of a bank of dimmer switches. Let’s watch just one.',0.7],
  ["It looks for a particular pattern of bright and dim lights. The closer the match here, the further it turns.",0.8],
  ["Let’s see what this dimmer does by itself. One light gets brighter. Another gets dimmer.",1.25],
  ['The model learned which patterns to look for and which lights to adjust during training.',0.55],
  ["Many adjustments add up to a new pattern. The same network does this for each word separately.",0.9]
])
scene('repeat','What goes up to the next layer?',[
  ["That's one layer. What goes upstairs?",1.8],
  ['The updated panels. The words in our sentence stay exactly the same.',0.7],
  ['On floor two, attention mixes information across words again.',0.6],
  ['Then the feed-forward network adjusts each panel on its own.',0.8],
  ['Each floor has its own learned settings. And it starts where the last floor left off.',0.9]
])
scene('read','Where does the guess come from?',[
  ["At the top, the model uses the last panel to score every possible next token.",0.6],
  ["We can try that same step early. Halfway up, Hood gets the highest score.",0.8],
  ["That's our preview. The model hasn't written Hood. Robin's numbers keep changing.",0.8],
  ["Near the top, Williams takes the lead.",1.0],
  ["Here we choose the highest scoring token. So the model writes Williams.",0.9]
])
scene('swap','Change one clue',[
  ["Try it yourself. Replace comedian with outlaw.",1.1],
  ['Everyone loves the outlaw Robin.',0.55],
  ["Same Robin, same place. Its starting lights are identical.",0.75],
  ["Which step first brings in the new clue?",2.7],
  ['Attention. Now Robin gets information from outlaw.',0.8],
  ['And watch that same dimmer on the first floor. With comedian, it turned a long way.',0.65],
  ['Change the word to outlaw, and it barely moves.',1.05],
  ["The dimmer only sees Robin’s panel. But attention has changed what it sees.",0.9],
  ['We picked this dimmer to show one change among many. After all twelve layers, this time the model writes Hood.',1.25]
])
scene('end','Across words, then within each word',[
  ['Back to comedian. What happens in each layer? Attention brings information across words.',0.6],
  ['The feed-forward network works within each word.',0.55],
  ['The new patterns go up. At the top, one more token joins the sentence.',1.15],
  ['Then the model can do it again.',0.9]
])
save('script',{...old,scenes})
const film=read('film')
film.output='transformer-lesson'
film.look='midnight'
const oldMarks=JSON.parse(readFileSync('hook-marks.json')).marks.filter(m=>m.scene==='hook'&&m.time<36.3)
const keep=new Set([...oldMarks.map(m=>m.name),'warm','ignite','pour','sign','gold','right2'])
const effects=film.mix.effects.filter(x=>keep.has(x.mark))
effects.push(
  {mark:'wire',sound:'shimmer',level:-13,seconds:1.35},
  {mark:'arrival',sound:'glass-ting',level:-7,pitch:3},
  {mark:'switch',sound:'button',level:-7,pitch:-5},
  {mark:'turn',sound:'shimmer',level:-14,pitch:-7,seconds:1.4},
  {mark:'raise',sound:'glass-ting',level:-9,pitch:6},
  {mark:'lower',sound:'glass-ting',level:-9,pitch:-4},
  {mark:'rise',sound:'shimmer',level:-8,seconds:1.8,pitch:-4}
)
film.mix = {polish:true, loudness:-14.2, target:{peak:-2.2,under:[10,12]},music:{level:'auto'},effects}
save('film',film)
const score=read('score')
const moods=['mystery','mystery','lab','lab','lab','wonder','mystery','wonder']
save('score',{...score,sections:scenes.map((s,i)=>({
  scene:s.id,mood:moods[i],grid:'none',energy:[0.33,i===5?0.6:0.42],level:0.9
}))})
