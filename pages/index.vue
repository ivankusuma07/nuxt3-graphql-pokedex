<template>
  <div class="container mx-auto">
    <Header />
    <Search @search="onSearch" />

    <Loader v-if="loading" class="py-24" label="Catching Pokémon..." />
    <p v-else-if="error && !pokemon.length" class="list-message">
      Couldn't load Pokémon.
      <Button variant="ghost" size="sm" @click="fetchPage(true)">
        <RotateCw :size="14" />
        Try again
      </Button>
    </p>
    <p v-else-if="!pokemon.length" class="list-message">
      No Pokémon found for "{{ searchTerm }}".
    </p>
    <template v-else>
      <ListCard :datas="pokemon" />
      <div v-if="hasMore || error" class="flex justify-center pt-4 pb-16">
        <Button :disabled="loadingMore" class="load-more" @click="fetchPage(false)">
          <Loader v-if="loadingMore" size="sm" label="Loading..." />
          <template v-else-if="error"><RotateCw :size="16" /> Retry</template>
          <template v-else><ChevronDown :size="16" /> Load more</template>
        </Button>
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
import { ChevronDown, RotateCw } from '@lucide/vue'
import { GET_POKEMON_LIST, GET_POKEMON_LIST_BY_NAME } from '~~/api/pokeList'

const PAGE_SIZE = 20

const { clients } = useApollo()
const { remember } = usePokemonNames()

const pokemon = ref<any[]>([])
const searchTerm = ref('')
const loading = ref(true)
const loadingMore = ref(false)
const hasMore = ref(true)
const error = ref(false)

// Incremented on every new search so responses from stale requests are ignored.
let requestId = 0

async function fetchPage(reset: boolean) {
  const id = reset ? ++requestId : requestId
  if (reset) {
    loading.value = true
    pokemon.value = []
  } else {
    if (loadingMore.value) return
    loadingMore.value = true
  }
  error.value = false

  const offset = pokemon.value.length
  const name = searchTerm.value
  const query = name ? GET_POKEMON_LIST_BY_NAME : GET_POKEMON_LIST
  const variables = name
    ? { name: `%${name}%`, limit: PAGE_SIZE, offset }
    : { limit: PAGE_SIZE, offset }

  try {
    const { data } = await clients!.default.query({ query, variables })
    if (id !== requestId) return
    const page = data?.pokemon ?? []
    remember(page)
    pokemon.value = [...pokemon.value, ...page]
    hasMore.value = page.length === PAGE_SIZE
  } catch (e) {
    if (id !== requestId) return
    console.error(e)
    error.value = true
  } finally {
    if (id === requestId) {
      loading.value = false
      loadingMore.value = false
    }
  }
}

function onSearch(name: string) {
  if (name === searchTerm.value) return
  searchTerm.value = name
  fetchPage(true)
}

fetchPage(true)
</script>

<style lang="postcss">
.list-message {
  @apply flex flex-col items-center gap-2 py-24 text-center;
  color: var(--text-secondary);
}

.load-more {
  @apply min-w-[10rem] h-10;
}

.load-more:disabled {
  @apply cursor-wait opacity-80;
}
</style>
