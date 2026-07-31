import { useState, useRef } from 'react'
import Iris from '../components/Iris'

interface Props { navigate: (p: string) => void }

export default function Upload({ navigate }: Props) {
  const [phase, setPhase] = useState<'drop' | 'uploading' | 'extracting' | 'done'>('drop')
  const [dragOver, setDragOver] = useState(false)
  const [progress, setProgress] = useState(0)
  const [fileName, setFileName] = useState('')
  const [errorType, setErrorType] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const startUpload = (name: string) => {
    setFileName(name)

    const ext = name.split('.').pop()?.toLowerCase()
    if (!['mp4', 'mov', 'webm', 'avi'].includes(ext ?? '')) {
      setErrorType('wrong-type')
      return
    }

    setPhase('uploading')
    let p = 0
    const t = setInterval(() => {
      p += Math.random() * 4 + 1
      if (p >= 100) {
        p = 100
        clearInterval(t)
        setProgress(1)
        setPhase('extracting')
        let ep = 0
        const t2 = setInterval(() => {
          ep += Math.random() * 2.5 + 0.5
          if (ep >= 100) {
            ep = 100
            clearInterval(t2)
            setPhase('done')
          }
          setProgress(ep / 100)
        }, 80)
      } else {
        setProgress(p / 100)
      }
    }, 120)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) startUpload(file.name)
  }

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) startUpload(file.name)
  }

  return (
    <div style={{ padding: '48px 48px', fontFamily: 'Inter, sans-serif', color: '#F2F0EA', minHeight: '100vh' }}>
      <div style={{ marginBottom: 40 }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 8 }}>NEW PROJECT</div>
        <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 36, fontWeight: 500, margin: 0, letterSpacing: '-0.01em' }}>Upload your video.</h1>
      </div>

      {/* Error states */}
      {errorType === 'wrong-type' && (
        <div style={{ marginBottom: 28, padding: '16px 20px', background: 'rgba(224,82,82,0.08)', border: '1px solid rgba(224,82,82,0.3)', borderRadius: 8 }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#E05252', letterSpacing: '0.08em', marginBottom: 6 }}>WRONG FILE TYPE</div>
          <p style={{ margin: 0, fontSize: 14, color: '#F2F0EA' }}>
            <strong>{fileName}</strong> is not a supported video format.
            Upload an MP4, MOV, WebM, or AVI file and try again.
          </p>
          <button onClick={() => setErrorType(null)} style={{ marginTop: 12, padding: '7px 14px', background: 'transparent', border: '1px solid rgba(224,82,82,0.3)', borderRadius: 5, color: '#E05252', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
            Choose a different file
          </button>
        </div>
      )}

      {errorType === 'too-large' && (
        <div style={{ marginBottom: 28, padding: '16px 20px', background: 'rgba(224,82,82,0.08)', border: '1px solid rgba(224,82,82,0.3)', borderRadius: 8 }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#E05252', letterSpacing: '0.08em', marginBottom: 6 }}>FILE TOO LARGE</div>
          <p style={{ margin: 0, fontSize: 14, color: '#F2F0EA' }}>
            Your file exceeds the 4 GB upload limit. Compress it to under 4 GB or upgrade to Agency plan for 10 GB uploads.
          </p>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, maxWidth: 960 }}>
        {/* Drop zone */}
        {(phase === 'drop' && !errorType) && (
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            style={{
              border: `2px dashed ${dragOver ? '#C9793A' : 'rgba(242,240,234,0.15)'}`,
              borderRadius: 10,
              padding: '80px 40px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', textAlign: 'center', gap: 16,
              background: dragOver ? 'rgba(201,121,58,0.04)' : 'transparent',
              transition: 'all 0.2s',
            }}
          >
            <input ref={inputRef} type="file" accept=".mp4,.mov,.webm,.avi" style={{ display: 'none' }} onChange={handleFile} />
            <div style={{ fontSize: 40 }}>↑</div>
            <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, fontWeight: 500, margin: 0 }}>
              {dragOver ? 'Drop to upload' : 'Drop your video here'}
            </h3>
            <p style={{ color: '#8B9099', fontSize: 14, margin: 0 }}>or click to browse</p>

            {/* Demo error buttons */}
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button onClick={(e) => { e.stopPropagation(); startUpload('pitch-reel.mp4') }} style={{ padding: '6px 14px', background: '#C9793A', border: 'none', borderRadius: 6, color: '#F2F0EA', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
                Demo: upload MP4
              </button>
              <button onClick={(e) => { e.stopPropagation(); setFileName('render.psd'); setErrorType('wrong-type') }} style={{ padding: '6px 14px', background: 'transparent', border: '1px solid rgba(242,240,234,0.15)', borderRadius: 6, color: '#8B9099', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
                Demo: wrong type
              </button>
            </div>
          </div>
        )}

        {/* Upload progress */}
        {phase === 'uploading' && (
          <div style={{ background: '#1C1F24', borderRadius: 10, padding: '48px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 20 }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em' }}>UPLOADING</div>
            <Iris size={80} progress={progress} />
            <div>
              <div style={{ fontFamily: 'Fraunces, serif', fontSize: 20, fontWeight: 500, marginBottom: 4 }}>{fileName}</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: '#C9793A' }}>{Math.round(progress * 100)}%</div>
            </div>
            {/* Progress bar */}
            <div style={{ width: '100%', height: 2, background: 'rgba(242,240,234,0.08)', borderRadius: 1 }}>
              <div style={{ width: `${progress * 100}%`, height: '100%', background: '#C9793A', borderRadius: 1, transition: 'width 0.1s' }} />
            </div>
            <p style={{ fontSize: 13, color: '#8B9099', margin: 0 }}>Do not close this window while uploading.</p>
          </div>
        )}

        {/* Extraction progress */}
        {phase === 'extracting' && (
          <div style={{ background: '#1C1F24', borderRadius: 10, padding: '48px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 20 }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em' }}>EXTRACTING FRAMES</div>
            <div style={{ position: 'relative' }}>
              <Iris size={100} progress={progress} spinning color="#C9793A" />
              <div style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: '#C9793A', fontWeight: 600,
              }}>
                {Math.round(progress * 100)}%
              </div>
            </div>
            <div style={{ fontFamily: 'Fraunces, serif', fontSize: 20, fontWeight: 500 }}>{fileName}</div>
            <div style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#8B9099', marginBottom: 8 }}>
                <span>Frames extracted</span>
                <span style={{ color: '#3EA39A' }}>{Math.round(progress * 2048)} / 2,048</span>
              </div>
              <div style={{ width: '100%', height: 2, background: 'rgba(242,240,234,0.08)', borderRadius: 1 }}>
                <div style={{ width: `${progress * 100}%`, height: '100%', background: '#C9793A', borderRadius: 1, transition: 'width 0.1s' }} />
              </div>
            </div>
            <p style={{ fontSize: 13, color: '#8B9099', margin: 0 }}>This usually takes 1–3 minutes depending on video length.</p>
          </div>
        )}

        {/* Done */}
        {phase === 'done' && (
          <div style={{ background: '#1C1F24', borderRadius: 10, padding: '48px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 20 }}>
            <Iris size={80} progress={1} color="#3EA39A" />
            <div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 8 }}>EXTRACTION COMPLETE</div>
              <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, fontWeight: 500, margin: '0 0 8px' }}>{fileName} is ready.</h3>
              <p style={{ fontSize: 14, color: '#8B9099', margin: 0 }}>2,048 frames extracted. Now place your overlays.</p>
            </div>
            <button onClick={() => navigate('editor')} style={{
              padding: '12px 28px', background: '#C9793A', border: 'none', borderRadius: 7,
              color: '#F2F0EA', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}>
              Open in Overlay Builder
            </button>
          </div>
        )}

        {/* Sidebar requirements */}
        <div>
          <div style={{ background: '#1C1F24', border: '1px solid rgba(242,240,234,0.08)', borderRadius: 10, padding: '28px 24px', marginBottom: 16 }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 16 }}>FILE REQUIREMENTS</div>
            {[
              ['Format', 'MP4, MOV, WebM, AVI'],
              ['Max size', '4 GB'],
              ['Max duration', '30 minutes'],
              ['Min resolution', '720p'],
              ['Recommended', '1080p or 4K'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 13 }}>
                <span style={{ color: '#8B9099' }}>{k}</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#F2F0EA' }}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{ background: '#1C1F24', border: '1px solid rgba(242,240,234,0.08)', borderRadius: 10, padding: '28px 24px' }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: '#3EA39A', letterSpacing: '0.1em', marginBottom: 16 }}>ALSO ACCEPTS</div>
            <p style={{ fontSize: 13, color: '#8B9099', lineHeight: 1.65, margin: 0 }}>
              Image sequences as a ZIP file (JPEG or PNG, numbered sequentially). Minimum 24 frames.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
