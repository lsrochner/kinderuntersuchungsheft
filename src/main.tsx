import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'

const sources = ['Gelbes Heft · U1','Entlassbrief der Geburtsklinik','Angabe der Eltern']
const key = 'kinderheft:mila:2026-12-10:u1:v1'
type Entry = {note:string; source:string}
type Page = 'Vorgeschichte' | 'Abschlussübersicht' | 'Patientenakte'
const read = (): Entry | null => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null')
    return typeof value?.note === 'string' && value.note.trim() && sources.includes(value.source) ? value : null
  } catch { return null }
}
function Button({secondary, ...props}:React.ButtonHTMLAttributes<HTMLButtonElement> & {secondary?:boolean}) {
  return <button className={secondary ? 'secondary' : 'primary'} {...props}/>
}
function Status({done,children}:{done:boolean;children:React.ReactNode}) {
  return <span className={'status '+(done?'done':'open')}>{done?'✓':'○'} {children}</span>
}
function Row({title,children}:{title:string;children:React.ReactNode}) {
  return <div className="row"><strong>{title}</strong><div>{children}</div></div>
}
function Input(props:React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <label>Angabe<textarea {...props}/></label>
}
function Select(props:React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <label>Quelle<select {...props}><option value="">Quelle auswählen</option>{sources.map(s=><option key={s}>{s}</option>)}</select></label>
}
function Dialog({entry,close,save}:{entry:Entry|null;close:()=>void;save:(e:Entry)=>void}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [note,setNote] = useState(entry?.note || '')
  const [source,setSource] = useState(entry?.source || '')
  const [error,setError] = useState('')
  useEffect(()=>{ref.current?.showModal()},[])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={close}>
    <form onSubmit={e=>{e.preventDefault()
      if(!note.trim()){setError('Bitte eine Angabe eingeben.');ref.current?.querySelector('textarea')?.focus();return}
      if(!sources.includes(source)){setError('Bitte eine Quelle auswählen.');return}
      try {save({note:note.trim(),source})} catch {setError('Speichern im Browser fehlgeschlagen. Die Eingabe bleibt geöffnet.')}
    }}>
      <small>Vorgeschichte · U1</small><h2 id="dialog-title">{entry?'Angabe bearbeiten':'Angabe ergänzen'}</h2>
      <p>Übertragen Sie die Schwangerschafts- und Geburtsanamnese und dokumentieren Sie die Quelle.</p>
      <Input required autoFocus value={note} onChange={e=>setNote(e.target.value)}/>
      <Select required value={source} onChange={e=>setSource(e.target.value)}/>
      {error && <p role="alert">{error}</p>}
      <footer><Button secondary type="button" onClick={close}>Abbrechen</Button><Button>Übernehmen</Button></footer>
    </form></dialog>
}
function App(){
 const [page,go]=useState<Page>('Vorgeschichte')
 const [entry,setEntry]=useState(read)
 const [editing,edit]=useState(false)
 const trigger=useRef<HTMLButtonElement>(null)
 const heading=useRef<HTMLHeadingElement>(null)
 function navigate(next:Page){go(next);requestAnimationFrame(()=>heading.current?.focus())}
 function close(){edit(false);requestAnimationFrame(()=>trigger.current?.focus())}
 const record=page==='Patientenakte'
 const finding=<Row title="Schwangerschafts- und Geburtsanamnese · U1"><Status done={!!entry}>{entry?'Ergänzt':'Abgleich offen'}</Status>{entry && <><p className="note">{entry.note}</p><small>Quelle · {entry.source}</small></>}</Row>
 const measures=<div className="metrics">{[['Gewicht','4.280 g'],['Länge','54 cm'],['Kopfumfang','37 cm']].map(([label,value])=><div key={label}><small>{label}</small><b>{value}</b></div>)}</div>
 return <><header><b>Kinderuntersuchungsheft</b><span>Praxisarbeitsplatz</span><span className="user">Dr. Nora Keller</span></header>
 <div className="layout"><aside><small>Patientin</small><h3>Mila Weber</h3><span>08.11.2026 · MW-026</span><hr/><small>U3 · Dokumentation</small><nav>{['Vorgeschichte','Entwicklung','Untersuchung','Beratung','Abschlussübersicht','Patientenakte'].map((name,i)=>{
 const active=page===name
 const content=<><i>{['◷','◇','✚','☏','☷','▤'][i]}</i>{name}</>
 return ['Vorgeschichte','Abschlussübersicht','Patientenakte'].includes(name)?<button key={name} aria-current={active?'page':undefined} onClick={()=>navigate(name as Page)}>{content}</button>:<span key={name}>{content}</span>
 })}</nav></aside><main><small>{record?'Patientenverwaltung / Patientenakte':'Kinderuntersuchungsheft / U3-Termin'}</small>
 <section className="patient"><div className="avatar">MW</div><div><h1>{record?'Mila Weber':'U3 · Mila Weber'}</h1><span>Geboren am 08.11.2026　·　Patientennummer MW-026</span></div>{!record&&<div className="appointment"><b>10.12.2026</b><small>U3-Termin · Entwurf</small></div>}</section>
 <h2 ref={heading} tabIndex={-1}>{record?'Patientenakte':page}</h2>
 {page==='Vorgeschichte'?<><article><h3>Schwangerschaft und Geburt</h3>{finding}
 <div className="actionline"><p>{entry?'Angabe in der digitalen Akte erfasst.':'Die Angabe fehlt in der digitalen Akte. Sie kann im mitgebrachten Gelben Heft vorliegen.'}</p><button className="secondary" ref={trigger} onClick={()=>edit(true)}>{entry?'Angabe bearbeiten':'Angabe ergänzen'}</button></div></article>
 <article><h3>Frühere Untersuchungen</h3><Row title="U1 · Neugeborenen-Erstuntersuchung">Geburtsklinik</Row><Row title="U2 · Basisuntersuchung">Geburtsklinik</Row></article><footer><Button onClick={()=>navigate('Abschlussübersicht')}>Zur Abschlussübersicht →</Button></footer></>:
 <><article><h3>{record?'Terminverlauf':'U3 · Dokumentationsstand'}</h3>{record&&<div className="visit"><b>10.12.2026　 U3-Untersuchung</b><small>Behandelnde Ärztin · Dr. Nora Keller</small></div>}{finding}</article>
 <article><h3>Körpermaße</h3>{measures}</article><footer><Button secondary onClick={()=>navigate('Vorgeschichte')}>Zur Vorgeschichte</Button>{!record&&<Button onClick={()=>navigate('Patientenakte')}>Zur Patientenakte →</Button>}</footer></>}
 </main></div>{editing&&<Dialog entry={entry} close={close} save={value=>{localStorage.setItem(key,JSON.stringify(value));setEntry(value);close()}}/>}</>
}
createRoot(document.getElementById('root')!).render(<App/>)
