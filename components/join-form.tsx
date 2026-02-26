"use client"

type JoinFormProps = {
	name: string
	onNameChange: (value: string) => void
	onJoin: () => void
}

// Isolated join form keeps name input simple and reusable.
export function JoinForm({ name, onNameChange, onJoin }: JoinFormProps) {
	return (
		<section className='rounded-md border p-4'>
			<h2 className='mb-3 text-lg font-semibold'>Join Game</h2>
			<div className='flex gap-2'>
				<input
					className='w-full rounded border px-3 py-2'
					type='text'
					placeholder='Your name'
					value={name}
					onChange={event => onNameChange(event.target.value)}
				/>
				<button
					className='rounded bg-black px-4 py-2 text-white cursor-pointer'
					onClick={onJoin}>
					Join
				</button>
			</div>
		</section>
	)
}
