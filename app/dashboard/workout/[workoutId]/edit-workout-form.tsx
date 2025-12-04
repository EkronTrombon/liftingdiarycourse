'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { updateWorkoutAction } from './actions'

interface EditWorkoutFormProps {
  workout: {
    id: number
    name: string
    scheduledFor: Date | null
  }
}

export default function EditWorkoutForm({ workout }: EditWorkoutFormProps) {
  const router = useRouter()
  const [name, setName] = useState(workout.name)
  const [date, setDate] = useState<Date>(workout.scheduledFor || new Date())
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string[]
    scheduledFor?: string[]
  }>({})

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setFieldErrors({})
    setIsSubmitting(true)

    try {
      const result = await updateWorkoutAction({
        workoutId: workout.id,
        name,
        scheduledFor: date,
      })

      if (result.success) {
        // Success - navigate back to dashboard
        router.push('/dashboard')
      } else {
        // Handle errors
        if ('errors' in result && result.errors) {
          setFieldErrors(result.errors)
        } else if ('error' in result && result.error) {
          setError(result.error)
        }
        setIsSubmitting(false)
      }
    } catch (error) {
      console.error('Failed to update workout:', error)
      setError('Failed to update workout. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Button
        variant="outline"
        onClick={() => router.back()}
        className="mb-6"
      >
        ← Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Edit Workout</CardTitle>
          <CardDescription>
            Update the name and date for your workout
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Workout Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Push Day, Leg Day, Full Body"
                disabled={isSubmitting}
                className={fieldErrors.name ? 'border-red-500' : ''}
              />
              {fieldErrors.name && (
                <p className="text-sm text-red-500">{fieldErrors.name[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Scheduled Date</Label>
              <DatePicker
                date={date}
                onDateChange={(newDate) => {
                  if (newDate) setDate(newDate)
                }}
                disabled={isSubmitting}
              />
              {fieldErrors.scheduledFor && (
                <p className="text-sm text-red-500">{fieldErrors.scheduledFor[0]}</p>
              )}
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
