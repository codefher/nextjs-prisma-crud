import { NextResponse } from 'next/server'
import { prisma } from '@/libs/prisma'

export async function GET(request, { params }) {
  const { id } = await params
  const task = await prisma.task.findUnique({
    where: {
      id: Number(id)
    }
  })

  return NextResponse.json(task)
}

export async function PUT(request, { params }) {
  const { id } = await params
  const data = await request.json()
  const updatedTask = await prisma.task.update({
    where: {
      id: Number(id)
    },
    data: data
  })
  return NextResponse.json(updatedTask)
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params
    const deletedTask = await prisma.task.delete({
      where: {
        id: Number(id)
      }
    })
    return NextResponse.json(deletedTask)
  } catch (error) {
    return NextResponse.json(error.message)
  }
}
