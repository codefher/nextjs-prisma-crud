'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, use } from 'react'

function NewPage({ params }) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const resolvedParams = params ? use(params) : {}

  useEffect(() => {
    if (resolvedParams.id) {
      fetch(`/api/tasks/${resolvedParams.id}`)
        .then(res => res.json())
        .then(data => {
          setTitle(data.title)
          setDescription(data.description)
        })
    }
  }, [resolvedParams.id])

  const onSubmit = async e => {
    e.preventDefault()

    if (resolvedParams.id) {
      const res = await fetch(`/api/tasks/${resolvedParams.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, description })
      })
      const data = await res.json()
    } else {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, description })
      })
      const data = await res.json()
    }

    router.refresh()
    router.push('/')
  }

  return (
    <div className="h-screen flex justify-center items-center">
      <form className="bg-slate-800 p-10 lg:w-1/4 md:w-1/2" onSubmit={onSubmit}>
        <label htmlFor="title" className="font-bold text-sm">
          Título de la tarea
        </label>

        <input
          type="text"
          id="title"
          className="border border-gray-400 p-2 mb-4 w-full text-black"
          placeholder="Título"
          onChange={e => setTitle(e.target.value)}
          value={title}
        />

        <label htmlFor="description" className="font-bold text-sm">
          Descripción de la tarea
        </label>
        <textarea
          rows="3"
          id="description"
          className="border border-gray-400 p-2 w-full text-black"
          placeholder="Describe tu tarea"
          onChange={e => setDescription(e.target.value)}
          value={description}
        ></textarea>

        <div className="flex justify-between">
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Crear
          </button>

          {resolvedParams.id && (
            <button
              className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded ml-auto"
              type="button"
              onClick={async () => {
                await fetch(`/api/tasks/${resolvedParams.id}`, {
                  method: 'DELETE'
                })
                router.refresh()
                router.push('/')
              }}
            >
              Delete
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default NewPage
