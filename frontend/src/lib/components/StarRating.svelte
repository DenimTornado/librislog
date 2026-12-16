<script module lang="ts">
	let fallbackGroupCounter = 0;
</script>

<script lang="ts">
	import { _ } from '#lib/i18n/index.js';

	function createInputGroupName(): string {
		if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
			return `rating-${crypto.randomUUID()}`;
		}
		fallbackGroupCounter += 1;
		return `rating-${fallbackGroupCounter}`;
	}

	let { value = $bindable(null), readonly = false, onChange }: {
		value?: number | null;
		readonly?: boolean;
		onChange?: (rating: number) => void;
	} = $props();

	const inputGroupName = createInputGroupName();
</script>

{#if readonly}
	<span class="inline-flex items-center gap-0.5 whitespace-nowrap" role="img" aria-label="{$_('common.rating')}: {value ?? 0}/5">
		{#each [1, 2, 3, 4, 5] as star}
			<svg
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				class="h-4 w-4 shrink-0 {(value ?? 0) >= star ? 'text-warning' : 'text-base-content/30'}"
				fill={(value ?? 0) >= star ? 'currentColor' : 'none'}
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path d="M12 2.5 15 8.6 21.7 9.6 16.9 14.3 18 21 12 17.8 6 21 7.1 14.3 2.3 9.6 9 8.6Z" />
			</svg>
		{/each}
	</span>
{:else}
	<div class="rating rating-sm" title={$_('common.clickToRate')}>
		{#each [1, 2, 3, 4, 5] as star}
			<input
				type="radio"
				name={inputGroupName}
				class="mask mask-star-2 bg-warning transition-all duration-150 cursor-pointer hover:scale-125 hover:bg-amber-600 active:scale-95 active:bg-amber-400"
				checked={value === star}
				onclick={() => onChange?.(star)}
				aria-label={$_('common.starLabel', { values: { star } })}
			/>
		{/each}
	</div>
{/if}
