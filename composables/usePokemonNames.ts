// Names of Pokémon already seen anywhere in the app, keyed by id, so a page can
// show a name before that Pokémon's own data has loaded.
export const usePokemonNames = () => {
  const names = useState<Record<number, string>>('pokemon-names', () => ({}))

  const remember = (mons: ({ id?: number; name?: string } | null | undefined)[]) => {
    for (const mon of mons) {
      if (mon?.id && mon.name) names.value[mon.id] = mon.name
    }
  }

  return { names, remember }
}
