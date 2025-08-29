import React, { useEffect, useMemo, useRef, useState } from 'react'

export default function GameRound({ question, startTime, onAnswer }:{question:any,startTime:number,onAnswer:(c:string)=>void}){
  const [remaining, setRemaining] = useState(10)
  const [locked, setLocked] = useState(false)

  useEffect(()=>{
    const tick = ()=>{
      const elapsed = Math.floor((Date.now()-startTime)/1000)
      const left = Math.max(0, 10 - elapsed)
      setRemaining(left)
    }
    const id = setInterval(tick, 100)
    tick()
    return ()=> clearInterval(id)
  },[startTime])

  function choose(label:string){
    if(locked) return
    setLocked(true)
    onAnswer(label)
  }

  const options = useMemo(()=>{
    const arr = [question.correct_name, ...question.distractors]
    return arr.sort(()=>Math.random()-0.5)
  },[question])

  return (
    <div className='container'>
      <div className='card grid'>
        <div className='timer'><div style={{width: `${(remaining/10)*100}%`}} /></div>
        <img src={question.image_url} alt='Who is this?' />
        <div className='answers'>
          {options.map((opt:string)=>(
            <button key={opt} className='btn secondary' onClick={()=> choose(opt)} disabled={locked}>{opt}</button>
          ))}
        </div>
        {question.attribution && (
          <small className='muted'>Image: <a href={question.attribution.page} target='_blank'>Wikimedia Commons</a></small>
        )}
        {question.fun_fact && <small className='muted'>Fact: {question.fun_fact}</small>}
      </div>
    </div>
  )
}
