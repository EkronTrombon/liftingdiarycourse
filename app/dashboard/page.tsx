import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getUserWorkoutsByDate } from '@/data/get-user-workouts-by-date'
import { DashboardClient } from './dashboard-client'

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export default async function DashboardPage(props: { searchParams: SearchParams }) {
  const session = await auth()
  const searchParams = await props.searchParams

  if (!session?.userId) {
    redirect('/sign-in')
  }

  // Get date from searchParams or use today
  const dateParam = typeof searchParams.date === 'string' ? searchParams.date : undefined
  const selectedDate = dateParam ? new Date(dateParam) : new Date()

  // Fetch workouts for the selected date
  const workouts = await getUserWorkoutsByDate(session.userId, selectedDate)

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">Workout Dashboard</h1>
      <DashboardClient
        workouts={workouts}
        initialDate={selectedDate}
      />
    </div>
  )
}
