type RoundTimerProps = {
	secondsLeft: number
	onStartRound: () => void
}

// Small timer block so round controls are not mixed into page layout code.
export function RoundTimer({ secondsLeft, onStartRound }: RoundTimerProps) {
	return (
		<section className='rounded-md border p-4'>
			<h2 className='text-lg font-semibold'>Round Timer</h2>
			<p className='mt-2 text-3xl'>{secondsLeft}s</p>
			<button
				className='mt-3 rounded bg-black px-4 py-2 text-white cursor-pointer'
				onClick={onStartRound}>
				Start Round
			</button>
		</section>
	)
}
