import SosTable from '../components/SosTable'

export default function SosHistoryPage({ events, ack }) {
  return <SosTable events={events} ack={ack} />
}
