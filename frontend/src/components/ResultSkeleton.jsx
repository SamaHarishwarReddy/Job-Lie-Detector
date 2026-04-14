function Bone({ className = '' }) {
  return <div className={`bg-parchment-dark rounded animate-pulse ${className}`} />
}
export default function ResultSkeleton() {
  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <section>
        <div className="h-px bg-ink/10 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <div className="flex justify-center"><Bone className="w-36 h-36 rounded-full" /></div>
          <div className="md:col-span-2 space-y-3">
            <Bone className="h-4 w-full" /><Bone className="h-4 w-5/6" /><Bone className="h-4 w-4/6" />
            <div className="grid grid-cols-4 gap-3 mt-4">{[1,2,3,4].map(i=><Bone key={i} className="h-16"/>)}</div>
          </div>
        </div>
      </section>
      <section>
        <Bone className="h-7 w-44 mb-5" />
        <div className="border border-ink/10 p-6 space-y-5">
          {[1,2,3,4,5].map(i=>(
            <div key={i} className="space-y-2">
              <div className="flex justify-between"><Bone className="h-3 w-32"/><Bone className="h-3 w-12"/></div>
              <Bone className="h-1.5 w-full"/>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
