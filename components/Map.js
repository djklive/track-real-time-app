import dynamic from 'next/dynamic'

const MapNoSSR = dynamic(() => import('./MapClient'), { ssr: false })

export default function Map(props) {
  return <MapNoSSR {...props} />
}