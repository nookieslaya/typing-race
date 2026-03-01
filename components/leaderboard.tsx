import type { Player } from "@/types/game"

// Props for the leaderboard list.
type LeaderboardProps = {
	players: Player[]
}

// Renders player ranking and ready status.
export function Leaderboard({ players }: LeaderboardProps) {
	return (
		<section className='rounded-md border p-4'>
			<h2 className='text-lg font-semibold'>Leaderboard</h2>
			<ul className='mt-3 space-y-2'>
				{players.map((player, index) => (
					<li key={player.id} className='rounded border p-2'>
						<div className='flex'>
							<p className='font-medium p-2 '>
								{index + 1}. {player.name}
							</p>
							<p
								className={`text-sm p-2 text-gray-600 ${
									player.isReady ? "text-green-600" : "text-red-600"
								}`}>
								{player.isReady ? "Ready!" : "Not ready"}
							</p>
						</div>

						<p className='text-sm text-gray-600'>
							WPM: {player.wpm} | Accuracy:{" "}
							{player.accuracy.toFixed(0)}% | Progress:{" "}
							{player.progress.toFixed(0)}% | Finish:{" "}
							{player.finishTimeSeconds !== null
								? `${player.finishTimeSeconds}s`
								: "-"}
						</p>
					</li>
				))}
			</ul>
		</section>
	)
}
