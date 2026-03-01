// Props for the round timer block.
type RoundTimerProps = {
	secondsLeft: number
	disabled: boolean
	onStartRound: () => void
}

// Shows remaining seconds and start button.
export function RoundTimer({
	secondsLeft,
	onStartRound,
	disabled,
}: RoundTimerProps) {
	return (
		<section className='rounded-md border p-4'>
			<h2 className='text-lg font-semibold'>Round Timer</h2>
			<p className='mt-2 text-3xl'>{secondsLeft}s</p>
			<button
				className={`mt-3 rounded px-4 py-2 text-white ${
					disabled
						? "bg-gray-400 cursor-not-allowed"
						: "bg-black cursor-pointer"
				}`}
				onClick={onStartRound}
				disabled={disabled}>
				Start Round
			</button>
		</section>
	)
}
