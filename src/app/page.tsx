import HomePage from '@/components/pages/HomePage'
import Footer from '@/components/layout/Footer'
import AttributionCookie from '@/components/AttributionCookie'

export default function Home() {
  return (
    <>
      {/* Reads ?ref=CODE off the URL and saves it as yg_ref so form
          submissions later in the session credit the right affiliate. */}
      <AttributionCookie />
      <HomePage />
      <Footer />
    </>
  )
}
