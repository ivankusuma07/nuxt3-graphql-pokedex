<template>
  <div class="detail-page">
    <div class="detail-toolbar">
      <Button to="/" class="detail-back">
        <ArrowLeft :size="16" class="detail-back-icon" />
        Back
      </Button>
    </div>

    <div v-if="!poke" class="detail-container">
      <Loader v-if="loading" class="detail-state" :label="loadingLabel" />
      <div v-else class="detail-state">
        <p>{{ error ? `Couldn't load ${num(props.ids)}.` : `Pokémon ${num(props.ids)} not found.` }}</p>
        <Button v-if="error" variant="secondary" size="sm" @click="refresh()">
          <RotateCw :size="14" />
          Try again
        </Button>
      </div>
    </div>
    <div v-else class="detail-container">
      <nav class="detail-nav" aria-label="Pokémon navigation">
        <NuxtLink
          v-if="prevMon"
          :to="`/detail/${prevMon.id}`"
          class="detail-nav-link"
          title="Previous (←)"
        >
          <ChevronLeft :size="20" class="detail-nav-arrow" />
          <span class="detail-nav-text">
            <span class="detail-nav-num">{{ num(prevMon.id) }}</span>
            <span class="detail-nav-name">{{ capitalize(prevMon.name) }}</span>
          </span>
        </NuxtLink>
        <span v-else />
        <NuxtLink
          v-if="nextMon"
          :to="`/detail/${nextMon.id}`"
          class="detail-nav-link detail-nav-next"
          title="Next (→)"
        >
          <span class="detail-nav-text">
            <span class="detail-nav-num">{{ num(nextMon.id) }}</span>
            <span class="detail-nav-name">{{ capitalize(nextMon.name) }}</span>
          </span>
          <ChevronRight :size="20" class="detail-nav-arrow" />
        </NuxtLink>
      </nav>

      <div class="detail-layout">
      <div class="detail-hero">
      <div class="detail-header" :style="{ '--type-color': `var(--${primaryType})` }">
        <div class="detail-sprite" :class="{ 'is-animated': showAnimated }">
          <img
            :key="spriteSrc"
            :src="spriteSrc"
            @load="onSpriteLoad"
            @error="onSpriteError"
            :alt="`${capitalizedName}${shiny ? ' (shiny)' : ''}`"
          />
        </div>
        <div class="sprite-controls">
          <div v-if="hasAnimated" class="sprite-segment" role="group" aria-label="Sprite style">
            <button
              type="button"
              :class="{ active: showAnimated }"
              :aria-pressed="showAnimated"
              @click="spriteMode = 'animated'"
            >
              Animated
            </button>
            <button
              type="button"
              :class="{ active: !showAnimated }"
              :aria-pressed="!showAnimated"
              @click="spriteMode = 'artwork'"
            >
              Artwork
            </button>
          </div>
          <button
            type="button"
            class="sprite-toggle"
            :class="{ active: shiny }"
            :aria-pressed="shiny"
            title="Shiny"
            @click="shiny = !shiny"
          >
            <Sparkles :size="16" />
          </button>
          <button
            v-if="showAnimated && hasBack"
            type="button"
            class="sprite-toggle"
            :class="{ active: back }"
            :aria-pressed="back"
            title="Turn around"
            @click="back = !back"
          >
            <Repeat :size="16" />
          </button>
        </div>
      </div>

      <div class="detail-body">
        <div class="detail-id">{{ num(poke.id) }}</div>
        <h1 class="detail-name">{{ capitalizedName }}</h1>
        <div class="detail-genus">{{ genus }}</div>
        <div class="detail-types">
          <span
            v-for="t in poke.type"
            :key="t.id"
            :class="`type-badge type-${t.type.name}`"
          >
            {{ t.type.name }}
          </span>
        </div>
        <div class="detail-measurements">
          <div class="measure-item">
            <span class="measure-label">Height</span>
            <span class="measure-value">{{ height }}</span>
          </div>
          <div class="measure-item">
            <span class="measure-label">Weight</span>
            <span class="measure-value">{{ weight }}</span>
          </div>
        </div>
      </div>
      </div>

      <div class="detail-panel">
      <div class="detail-tabs" role="tablist" aria-label="Pokémon details">
        <button
          v-for="t in tabs"
          :key="t.id"
          type="button"
          role="tab"
          class="detail-tab"
          :class="{ active: activeTab === t.id }"
          :aria-selected="activeTab === t.id"
          @click="tab = t.id"
        >
          {{ t.label }}
        </button>
      </div>

      <section class="detail-section" v-if="flavorText" v-show="activeTab === 'about'">
        <h2 class="section-title">Pokédex Entry</h2>
        <p class="flavor-text">{{ flavorText }}</p>
      </section>

      <section class="detail-section" v-if="poke.stats?.length" v-show="activeTab === 'stats'">
        <h2 class="section-title">Stats</h2>
        <div class="stats-grid">
          <div v-for="s in poke.stats" :key="s.stat.name" class="stat-row">
            <span class="stat-label">{{ statLabel(s.stat.name) }}</span>
            <span class="stat-value">{{ s.base_stat }}</span>
            <div class="stat-bar-bg">
              <div
                class="stat-bar-fill"
                :style="{ width: statPercent(s.base_stat) }"
              ></div>
            </div>
          </div>
        </div>
        <div class="stat-total">
          Total: <strong>{{ statTotal }}</strong>
        </div>
      </section>

      <section class="detail-section" v-if="poke.abilities?.length" v-show="activeTab === 'about'">
        <h2 class="section-title">Abilities</h2>
        <div class="abilities-list">
          <div v-for="a in poke.abilities" :key="a.ability.name" class="ability-item">
            <span class="ability-name">
              {{ capitalize(a.ability.name) }}
            </span>
            <span v-if="a.is_hidden" class="ability-hidden">(Hidden)</span>
          </div>
        </div>
      </section>

      <section class="detail-section" v-if="pokemonInChain" v-show="activeTab === 'evolution'">
        <h2 class="section-title">Evolution Chain</h2>
        <div class="evo-chain-flow" :class="{ 'is-branched': pokemonInChain.children.length > 1 }">
          <div class="evo-node">
            <nuxt-link :to="`/detail/${pokemonInChain.base.id}`" class="evo-link">
              <div class="evo-img-wrapper">
                <img :src="pokemonInChain.base.sprite" @error="onEvoError" width="96" height="96" alt="" />
              </div>
              <div class="evo-name">{{ pokemonInChain.base.name }}</div>
            </nuxt-link>
          </div>
          <template v-if="pokemonInChain.children.length === 1">
            <template v-for="child in pokemonInChain.children" :key="child.pokemon.id">
              <div class="evo-condition">
                <div class="evo-arrow"><ArrowDown :size="18" class="evo-arrow-down" /><ArrowRight :size="18" class="evo-arrow-right" /></div>
                <div class="evo-trigger">{{ evoTriggerText(child.evo) }}</div>
              </div>
              <div class="evo-node">
                <nuxt-link :to="`/detail/${child.pokemon.id}`" class="evo-link">
                  <div class="evo-img-wrapper">
                    <img :src="child.pokemon.sprite" @error="onEvoError" width="96" height="96" alt="" />
                  </div>
                  <div class="evo-name">{{ child.pokemon.name }}</div>
                </nuxt-link>
              </div>
              <template v-for="gc in child.grandchildren" :key="gc.pokemon.id">
                <div class="evo-condition">
                  <div class="evo-arrow"><ArrowDown :size="18" class="evo-arrow-down" /><ArrowRight :size="18" class="evo-arrow-right" /></div>
                  <div class="evo-trigger">{{ evoTriggerText(gc.evo) }}</div>
                </div>
                <div class="evo-node">
                  <nuxt-link :to="`/detail/${gc.pokemon.id}`" class="evo-link">
                    <div class="evo-img-wrapper">
                      <img :src="gc.pokemon.sprite" @error="onEvoError" width="96" height="96" alt="" />
                    </div>
                    <div class="evo-name">{{ gc.pokemon.name }}</div>
                  </nuxt-link>
                </div>
              </template>
            </template>
          </template>
          <template v-else>
            <div class="evo-branch-indicator"><ArrowDown :size="18" /></div>
            <div class="evo-branch-grid">
              <div v-for="child in pokemonInChain.children" :key="child.pokemon.id" class="evo-branch-item">
                <div class="evo-branch-condition">{{ evoTriggerText(child.evo) }}</div>
                <nuxt-link :to="`/detail/${child.pokemon.id}`" class="evo-link">
                  <div class="evo-img-wrapper">
                    <img :src="child.pokemon.sprite" @error="onEvoError" width="80" height="80" alt="" />
                  </div>
                  <div class="evo-name evo-branch-name">{{ child.pokemon.name }}</div>
                </nuxt-link>
              </div>
            </div>
          </template>
        </div>
      </section>

      <section class="detail-section" v-if="typeEffectiveness.length" v-show="activeTab === 'stats'">
        <h2 class="section-title">Type Effectiveness</h2>
        <div class="effectiveness-grid">
          <div
            v-for="entry in typeEffectiveness"
            :key="entry.type"
            class="eff-item"
            :class="`eff-${entry.class}`"
          >
            <div class="eff-type">{{ entry.type }}</div>
            <div class="eff-value">&times;{{ entry.multiplier }}</div>
          </div>
        </div>
      </section>

      <section class="detail-section" v-if="poke.moves?.length" v-show="activeTab === 'moves'">
        <h2 class="section-title">Moves</h2>
        <div class="moves-table-wrapper">
          <table class="moves-table">
            <thead>
              <tr>
                <th>Lv</th>
                <th>Move</th>
                <th>Type</th>
                <th>Pow</th>
                <th>Acc</th>
                <th>PP</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in poke.moves" :key="m.move.name + m.level">
                <td>{{ m.level }}</td>
                <td>{{ capitalize(m.move.name) }}</td>
                <td>
                  <span :class="`move-type type-${m.move.type.name}`">
                    {{ m.move.type.name }}
                  </span>
                </td>
                <td>{{ m.move.power || '&mdash;' }}</td>
                <td>{{ m.move.accuracy || '&mdash;' }}</td>
                <td>{{ m.move.pp }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="detail-section" v-show="activeTab === 'about'">
        <h2 class="section-title">Breeding</h2>
        <div class="breeding-grid">
          <div class="breeding-item">
            <span class="breeding-label">Egg Groups</span>
            <span class="breeding-value">
              <template v-if="eggGroups?.length">
                {{ eggGroups.join(', ') }}
              </template>
              <span v-else class="text-gray-500">None</span>
            </span>
          </div>
          <div class="breeding-item">
            <span class="breeding-label">Gender Ratio</span>
            <span class="breeding-value">{{ genderRatio }}</span>
          </div>
          <div class="breeding-item">
            <span class="breeding-label">Egg Cycles</span>
            <span class="breeding-value">{{ hatchCounter }} cycles</span>
          </div>
          <div class="breeding-item">
            <span class="breeding-label">Capture Rate</span>
            <span class="breeding-value">{{ captureRate }}</span>
          </div>
          <div class="breeding-item">
            <span class="breeding-label">Base Happiness</span>
            <span class="breeding-value">{{ baseHappiness }}</span>
          </div>
          <div class="breeding-item">
            <span class="breeding-label">Base EXP</span>
            <span class="breeding-value">{{ baseExp }}</span>
          </div>
        </div>
      </section>

      <section class="detail-section" v-if="forms.length" v-show="activeTab === 'evolution'">
        <h2 class="section-title">Forms</h2>
        <div class="forms-grid">
          <div v-for="f in forms" :key="f.form_name || f.name" class="form-item">
            <img
              :src="formSprite(f)"
              @error="onEvoError"
              width="96"
              height="96"
              alt=""
            />
            <div class="form-name">{{ f.displayName }}</div>
            <div v-if="f.is_mega" class="form-badge">Mega</div>
          </div>
        </div>
      </section>
      </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ArrowDown, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Repeat, RotateCw, Sparkles } from '@lucide/vue'
import { GET_DETAIL_POKEMON } from '~~/api/pokeList'
import img from '@/assets/img/pokedex_logo.png'

const props = defineProps({
  ids: {
    type: Number,
    default: 0
  }
})

// Lazy so the page renders straight away and shows a loader while the next
// Pokémon is fetched, instead of holding the previous one on screen.
const variables = { id: props.ids }
const { data, status, error, refresh } = useLazyAsyncQuery(GET_DETAIL_POKEMON, variables)
const loading = computed(() => status.value === 'idle' || status.value === 'pending')

const poke = computed(() => data.value?.pokemon?.[0] || null)
const prevMon = computed(() => data.value?.prev?.[0] || null)
const nextMon = computed(() => data.value?.next?.[0] || null)

// Remember the names this page knows about, so navigating to any of them can
// show "Loading Name (#id)..." while that Pokémon is fetched
const { names, remember } = usePokemonNames()
watch(
  data,
  () => {
    const species = poke.value?.specy?.evo?.pokemonspecies || []
    remember([
      poke.value,
      prevMon.value,
      nextMon.value,
      ...species.map((s: any) => ({ id: s.mons?.[0]?.id, name: s.name }))
    ])
  },
  { immediate: true }
)

const loadingLabel = computed(() => {
  const name = names.value[props.ids]
  return name ? `Loading ${capitalize(name)} (${num(props.ids)})...` : `Loading ${num(props.ids)}...`
})

// Arrow keys step through the Pokédex, unless the user is typing somewhere
function onKeydown(e: KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
  const target = e.target as HTMLElement | null
  if (target?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName || '')) return
  const mon = e.key === 'ArrowLeft' ? prevMon.value : e.key === 'ArrowRight' ? nextMon.value : null
  if (mon) navigateTo(`/detail/${mon.id}`)
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

// Sprite viewer: animated (Showdown / Gen V GIFs) or official artwork,
// with shiny and front/back toggles. URLs come from the GraphQL sprite data.
const spriteMode = ref<'animated' | 'artwork'>('animated')
const shiny = ref(false)
const back = ref(false)
const brokenSprites = ref(new Set<string>())

const spriteData = computed(() => {
  const raw = poke.value?.image?.[0]?.sprites
  if (!raw) return null
  if (typeof raw !== 'string') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
})

const animatedSources = (key: string): string[] => {
  const sp = spriteData.value
  return [
    sp?.other?.showdown?.[key],
    sp?.versions?.['generation-v']?.['black-white']?.animated?.[key]
  ].filter(Boolean)
}

const usable = (urls: string[]) => urls.find((u) => !brokenSprites.value.has(u))

const hasAnimated = computed(() => !!usable(animatedSources('front_default')))
const hasBack = computed(() => !!usable(animatedSources('back_default')))
const showAnimated = computed(() => spriteMode.value === 'animated' && hasAnimated.value)

const spriteSrc = computed(() => {
  if (!poke.value) return img
  if (showAnimated.value) {
    const side = back.value && hasBack.value ? 'back' : 'front'
    const src =
      usable(animatedSources(`${side}_${shiny.value ? 'shiny' : 'default'}`)) ||
      usable(animatedSources(`${side}_default`))
    if (src) return src
  }
  const art = spriteData.value?.other?.['official-artwork']
  return usable([shiny.value && art?.front_shiny, art?.front_default].filter(Boolean)) || img
})

// GIFs come in all sizes, so scale each one up crisply to a similar footprint
function onSpriteLoad(e: Event) {
  const el = e.target as HTMLImageElement
  if (!showAnimated.value) return
  const largest = Math.max(el.naturalWidth, el.naturalHeight) || 1
  el.style.width = `${el.naturalWidth * Math.min(3, 180 / largest)}px`
}

function onSpriteError() {
  if (spriteSrc.value === img) return
  brokenSprites.value = new Set(brokenSprites.value).add(spriteSrc.value)
}

// Tabs keep the page short: only one group of sections shows at a time
type TabId = 'about' | 'stats' | 'evolution' | 'moves'
const tab = ref<TabId>('about')
const tabs = computed(() => {
  const list: { id: TabId; label: string }[] = [
    { id: 'about', label: 'About' },
    { id: 'stats', label: 'Stats' }
  ]
  if (pokemonInChain.value || forms.value.length) list.push({ id: 'evolution', label: 'Evolution' })
  if (poke.value?.moves?.length) list.push({ id: 'moves', label: 'Moves' })
  return list
})
const activeTab = computed(() =>
  tabs.value.some((t) => t.id === tab.value) ? tab.value : 'about'
)

const capitalizedName = computed(() => {
  if (!poke.value) return ''
  return poke.value.name.charAt(0).toUpperCase() + poke.value.name.slice(1)
})

const genus = computed(() => {
  if (!poke.value?.specy?.genus) return ''
  const entry = poke.value.specy.genus.find((g: any) => g.language_id === 9)
  return entry?.genus || ''
})

const primaryType = computed(() => {
  return poke.value?.type?.[0]?.type?.name || 'normal'
})

const height = computed(() => {
  if (!poke.value?.height) return ''
  const h = poke.value.height / 10
  return h >= 1 ? `${h.toFixed(1)} m` : `${Math.round(h * 100)} cm`
})

const weight = computed(() => {
  if (!poke.value?.weight) return ''
  return `${(poke.value.weight / 10).toFixed(1)} kg`
})

const baseExp = computed(() => {
  return poke.value?.base_experience ?? 'Unknown'
})

const statTotal = computed(() => {
  if (!poke.value?.stats) return 0
  return poke.value.stats.reduce((sum: number, s: any) => sum + s.base_stat, 0)
})

const statPercent = (val: number) => {
  return `${Math.min((val / 255) * 100, 100)}%`
}

const statLabel = (name: string) => {
  const labels: Record<string, string> = {
    hp: 'HP',
    attack: 'Atk',
    defense: 'Def',
    'special-attack': 'SpA',
    'special-defense': 'SpD',
    speed: 'Spe'
  }
  return labels[name] || name
}

const toPokemon = (s: any) => {
  const mon = s.mons?.[0]
  const sprites = mon?.sprite?.[0]?.sprites
  return {
    id: mon?.id || s.id,
    name: s.name.charAt(0).toUpperCase() + s.name.slice(1),
    sprite: sprites?.other?.['official-artwork']?.front_default || img
  }
}

const toEvoDetail = (s: any) => {
  const d = s.evo_detail?.[0]
  if (!d) return null
  return {
    level: d.min_level,
    trigger: d.trigger?.name,
    item: d.item?.name,
    move: d.known_move?.name
  }
}

const pokemonInChain = computed(() => {
  if (!poke.value?.specy?.evo?.pokemonspecies) return null
  const all = poke.value.specy.evo.pokemonspecies
  if (!all.length) return null

  const map: Record<number, any> = {}
  for (const s of all) map[s.id] = s

  const base = all.find((s: any) => !s.evolves_from_species_id)
  if (!base) return { base: toPokemon(all[0]), children: [] }

  const children: any[] = []
  for (const s of all) {
    if (s.evolves_from_species_id === base.id) {
      children.push({
        pokemon: toPokemon(s),
        evo: toEvoDetail(s),
        grandchildren: all.filter((x: any) => x.evolves_from_species_id === s.id).map((x: any) => ({
          pokemon: toPokemon(x),
          evo: toEvoDetail(x)
        }))
      })
    }
  }

  return { base: toPokemon(base), children }
})

const typeEffectiveness = computed(() => {
  if (!poke.value?.type) return []
  const allTypes = [
    'normal', 'fire', 'water', 'electric', 'grass', 'ice',
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ]
  const combined: Record<string, number> = {}
  for (const t of allTypes) combined[t] = 1
  for (const t of poke.value.type) {
    const effs = t.type.efficacy || []
    for (const e of effs) {
      const atkName = e.attacking_type?.name
      if (atkName && combined[atkName] != null) {
        combined[atkName] *= e.damage_factor / 100
      }
    }
  }
  return allTypes
    .map((type) => ({
      type,
      multiplier: combined[type],
      class:
        combined[type] === 0
          ? 'immune'
          : combined[type] >= 4
            ? 'double-weak'
            : combined[type] > 1
              ? 'weak'
              : combined[type] === 1
                ? 'normal'
                : combined[type] > 0
                  ? 'resist'
                  : 'immune'
    }))
    .sort((a, b) => b.multiplier - a.multiplier)
})

const flavorText = computed(() => {
  const texts = poke.value?.specy?.flavor_texts
  if (!texts?.length) return ''
  const ft = texts[0].flavor_text
  return ft?.replace(/\f/g, ' ')?.replace(/\n/g, ' ') || ''
})

const eggGroups = computed(() => {
  const groups = poke.value?.specy?.egg_groups
  if (!groups?.length) return []
  return groups.map((g: any) => {
    const name = g.egg_group?.name || ''
    return name.charAt(0).toUpperCase() + name.slice(1)
  })
})

const genderRatio = computed(() => {
  const rate = poke.value?.specy?.gender_rate
  if (rate == null) return 'Unknown'
  if (rate === -1) return 'Genderless'
  const female = (rate / 8) * 100
  const male = 100 - female
  return `${male.toFixed(0)}% Male / ${female.toFixed(0)}% Female`
})

const hatchCounter = computed(() => {
  return poke.value?.specy?.hatch_counter ?? 'Unknown'
})

const captureRate = computed(() => {
  return poke.value?.specy?.capture_rate ?? 'Unknown'
})

const baseHappiness = computed(() => {
  return poke.value?.specy?.base_happiness ?? 'Unknown'
})

const forms = computed(() => {
  const fm = poke.value?.forms
  if (!fm?.length) return []
  return fm.map((f: any) => ({
    ...f,
    displayName: f.pokemonformnames?.[0]?.name || f.form_name || f.name
  }))
})

const formSprite = (f: any) => {
  const baseId = poke.value?.id
  if (!baseId) return img
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${baseId}.png`
}

const evoTriggerText = (detail: any) => {
  if (!detail) return ''
  if (detail.trigger === 'level-up') {
    return detail.level ? `Lv. ${detail.level}` : 'Level up'
  }
  if (detail.trigger === 'use-item') {
    return detail.item ? capitalize(detail.item) : 'Use item'
  }
  if (detail.trigger === 'trade') {
    return 'Trade'
  }
  if (detail.trigger === 'shed') {
    return 'Has empty slot in party'
  }
  if (detail.trigger === 'spin') {
    return 'Spin around'
  }
  if (detail.trigger === 'tower-of-darkness' || detail.trigger === 'tower-of-waters') {
    return capitalize(detail.trigger.replace(/-/g, ' '))
  }
  if (detail.trigger === 'level-up-with-overworld-rain') {
    return 'Level up in rain'
  }
  if (detail.trigger === 'level-up-night') {
    return detail.level ? `Lv. ${detail.level} (Night)` : 'Level up at night'
  }
  if (detail.trigger === 'level-up-day') {
    return detail.level ? `Lv. ${detail.level} (Day)` : 'Level up during day'
  }
  if (detail.trigger === 'level-up-dark' || detail.trigger === 'level-up-darkly') {
    return detail.level ? `Lv. ${detail.level} (Dark)` : 'Level up in dark place'
  }
  if (detail.trigger === 'level-up-rainy' || detail.trigger === 'level-up-with-overworld-rain') {
    return detail.level ? `Lv. ${detail.level} (Rain)` : 'Level up in rain'
  }
  if (detail.trigger === 'other') {
    if (detail.move) return `Learn ${capitalize(detail.move)}`
    if (detail.item) return capitalize(detail.item)
    return 'Special condition'
  }
  if (detail.level) return `Lv. ${detail.level}`
  return capitalize(detail.trigger?.replace(/-/g, ' ') || '')
}

const capitalize = (s: string) => {
  if (!s) return ''
  return s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

const num = (order: number) => {
  if (order < 10) return `#00${order}`
  if (order < 100) return `#0${order}`
  return `#${order}`
}

function onEvoError(e: any) {
  e.target.src = img
  e.target.style = 'width: 80px; height: 80px;'
}
</script>

<style lang="postcss">
.detail-page {
  @apply min-h-screen flex flex-col items-center py-6 px-4;
  background: var(--bg-primary);
}

.detail-toolbar {
  @apply w-full max-w-5xl flex items-center mb-4;
}

.btn.detail-back {
  @apply rounded-full pl-3 pr-4 py-2;
  box-shadow: 0 2px 8px var(--shadow);
}

.btn.detail-back:hover {
  opacity: 1;
  background: var(--bg-evo-circle);
}

.detail-back-icon {
  transition: transform 0.2s;
}

.detail-back:hover .detail-back-icon {
  transform: translateX(-3px);
}

.detail-container {
  @apply w-full max-w-5xl mx-auto rounded-2xl overflow-hidden shadow-2xl;
  background: var(--bg-secondary);
  box-shadow: 0 0 30px var(--shadow);
}

.detail-state {
  @apply flex flex-col items-center justify-center gap-3 text-center;
  min-height: 60vh;
  color: var(--text-secondary);
}

.detail-nav {
  @apply flex items-center justify-between gap-2 px-2 py-2;
}

.detail-nav-link {
  @apply flex items-center gap-2 min-w-0 px-3 py-1.5 rounded-lg no-underline transition-colors;
  color: var(--text-secondary);
}

.detail-nav-link:hover {
  background: var(--bg-evo-circle);
  color: var(--text-primary);
}

.detail-nav-next {
  @apply text-right;
}

.detail-nav-arrow {
  @apply shrink-0;
}

.detail-nav-text {
  @apply flex flex-col min-w-0;
}

.detail-nav-num {
  @apply text-xs font-bold;
  color: var(--text-muted);
}

.detail-nav-name {
  @apply text-sm font-semibold truncate;
}

.detail-layout {
  @apply lg:grid lg:items-start;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
}

.detail-hero {
  @apply lg:sticky lg:top-4;
}

.detail-panel {
  @apply border-t lg:border-t-0 lg:border-l;
  border-color: var(--border-color);
}

.detail-header {
  @apply relative flex flex-col justify-center items-center gap-3 px-6 pt-6 pb-4;
  background: linear-gradient(
    200deg,
    var(--type-color),
    color-mix(in srgb, var(--type-color) 35%, var(--bg-secondary))
  );
}

.detail-sprite {
  @apply flex items-end justify-center;
  height: 220px;
}

.detail-sprite img {
  @apply drop-shadow-2xl max-h-full;
  width: 220px;
  object-fit: contain;
  animation: sprite-float 3s ease-in-out infinite;
}

.detail-sprite.is-animated img {
  image-rendering: pixelated;
  max-width: 100%;
  animation: none;
}

@keyframes sprite-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

@media (prefers-reduced-motion: reduce) {
  .detail-sprite img { animation: none; }
}

.sprite-controls {
  @apply flex items-center gap-2;
}

.sprite-segment {
  @apply flex rounded-full p-0.5;
  background: rgba(0, 0, 0, 0.25);
}

.sprite-segment button,
.sprite-toggle {
  @apply text-xs font-semibold rounded-full transition-colors cursor-pointer;
  color: rgba(255, 255, 255, 0.85);
}

.sprite-segment button {
  @apply px-3 py-1;
}

.sprite-segment button.active {
  background: rgba(255, 255, 255, 0.9);
  color: #1f2937;
}

.sprite-toggle {
  @apply flex items-center justify-center w-8 h-8;
  background: rgba(0, 0, 0, 0.25);
}

.sprite-toggle:hover,
.sprite-segment button:not(.active):hover {
  color: #fff;
}

.sprite-toggle.active {
  background: rgba(255, 255, 255, 0.9);
  color: #d97706;
}

.detail-tabs {
  @apply flex gap-1 px-4 pt-3 border-b overflow-x-auto overflow-y-hidden;
  border-color: var(--border-color);
}

.detail-tab {
  @apply px-4 py-2 text-sm font-semibold border-b-2 border-transparent transition-colors whitespace-nowrap cursor-pointer;
  color: var(--text-secondary);
  margin-bottom: -1px;
}

.detail-tab:hover {
  color: var(--text-primary);
}

.detail-tab.active {
  color: var(--text-primary);
  border-color: currentColor;
}

.detail-panel .detail-section {
  @apply border-t-0 pb-2;
}

.detail-body {
  @apply text-center px-6 py-5;
}

.detail-id {
  @apply text-lg font-bold mb-1;
  color: var(--text-secondary);
}

.detail-name {
  @apply text-3xl font-bold mb-2;
  color: var(--text-primary);
}

.detail-genus {
  @apply text-base mb-4;
  color: var(--text-secondary);
}

.detail-types {
  @apply flex justify-center gap-3 mb-4;
}

.type-badge {
  @apply px-5 py-1.5 rounded-full text-white text-sm font-semibold capitalize;
}

.detail-measurements {
  @apply flex justify-center gap-8 mt-3;
}

.measure-item {
  @apply flex flex-col items-center;
}

.measure-label {
  @apply text-xs uppercase tracking-wider;
  color: var(--text-secondary);
}

.measure-value {
  @apply text-lg font-semibold;
  color: var(--text-primary);
}

.detail-section {
  @apply px-6 py-5 border-t;
  border-color: var(--border-color);
}

.section-title {
  @apply text-lg font-bold mb-4;
  color: var(--text-primary);
}

.stats-grid {
  @apply flex flex-col gap-2;
}

.stat-row {
  @apply flex items-center gap-3;
}

.stat-label {
  @apply w-10 text-sm font-semibold text-right;
  color: var(--text-secondary);
}

.stat-value {
  @apply w-8 text-sm font-bold text-right;
  color: var(--text-primary);
}

.stat-bar-bg {
  @apply flex-1 h-3 rounded-full overflow-hidden;
  background: var(--bg-stat-bar);
}

.stat-bar-fill {
  @apply h-full rounded-full transition-all;
  background: #7ac74c;
}

.stat-total {
  @apply text-sm text-right mt-2;
  color: var(--text-secondary);
}

.abilities-list {
  @apply flex flex-wrap gap-3;
}

.ability-item {
  @apply px-4 py-2 rounded-lg text-sm;
  background: var(--bg-primary);
}

.ability-name {
  @apply font-semibold;
  color: var(--text-primary);
}

.ability-hidden {
  @apply text-xs ml-1;
  color: var(--text-secondary);
}

.evo-chain-flow {
  @apply flex flex-col sm:flex-row sm:justify-center items-center gap-1 sm:gap-3;
}

.evo-chain-flow.is-branched {
  @apply sm:flex-col;
}

.evo-arrow-right {
  @apply hidden sm:block;
}

.evo-arrow-down {
  @apply sm:hidden;
}

.evo-node {
  @apply flex flex-col items-center;
}

.evo-link {
  @apply flex flex-col items-center no-underline;
}

.evo-img-wrapper {
  @apply p-2 rounded-full;
  background: var(--bg-evo-circle);
}

.evo-img-wrapper img {
  @apply block;
}

.evo-name {
  @apply text-sm mt-1 text-center font-semibold;
  color: var(--text-primary);
}

.evo-condition {
  @apply flex flex-col items-center py-1;
}

.evo-arrow {
  @apply flex justify-center;
  color: var(--text-secondary);
}

.evo-trigger {
  @apply text-xs font-semibold mt-1 px-3 py-1 rounded-full;
  color: #ffd700;
  background: rgba(255, 215, 0, 0.1);
}

.evo-branch-indicator {
  @apply flex justify-center py-1;
  color: var(--text-secondary);
}

.evo-branch-grid {
  @apply flex flex-wrap justify-center gap-4 mt-2;
}

.evo-branch-item {
  @apply flex flex-col items-center;
}

.evo-branch-condition {
  @apply text-xs font-semibold mb-2 px-2 py-1 rounded-full text-center;
  color: #ffd700;
  background: rgba(255, 215, 0, 0.1);
  max-width: 120px;
}

.evo-branch-name {
  @apply text-xs;
}

.effectiveness-grid {
  @apply grid grid-cols-3 sm:grid-cols-6 gap-2;
}

.eff-item {
  @apply px-3 py-2 rounded-lg text-center text-xs font-semibold;
}

.eff-double-weak { background: #e74c3c; color: #fff; }
.eff-weak { background: #e67e22; color: #fff; }
.eff-normal { background: var(--bg-stat-bar); color: var(--text-secondary); }
.eff-resist { background: #27ae60; color: #fff; }
.eff-immune { background: #7f8c8d; color: #fff; }

.eff-type {
  @apply capitalize;
}

.eff-value {
  @apply text-xs opacity-80;
}

.moves-table-wrapper {
  @apply overflow-auto;
  max-height: 26rem;
}

.moves-table thead th {
  @apply sticky top-0;
  background: var(--bg-secondary);
}

.moves-table {
  @apply w-full text-sm text-left;
}

.moves-table th {
  @apply px-3 py-2 text-xs uppercase tracking-wider font-semibold;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
}

.moves-table td {
  @apply px-3 py-2;
  color: var(--text-primary);
  border-bottom: 1px solid var(--bg-primary);
}

.move-type {
  @apply px-2 py-0.5 rounded text-xs text-white font-semibold capitalize;
}

.flavor-text {
  @apply text-sm leading-relaxed;
  color: var(--text-secondary);
}

.breeding-grid {
  @apply grid grid-cols-2 gap-4;
}

.breeding-item {
  @apply flex flex-col gap-1;
}

.breeding-label {
  @apply text-xs uppercase tracking-wider;
  color: var(--text-secondary);
}

.breeding-value {
  @apply text-sm font-semibold;
  color: var(--text-primary);
}

.forms-grid {
  @apply grid grid-cols-2 sm:grid-cols-3 gap-4;
}

.form-item {
  @apply flex flex-col items-center p-3 rounded-lg;
  background: var(--bg-primary);
}

.form-item img {
  @apply block;
}

.form-name {
  @apply text-sm text-center mt-1 capitalize;
  color: var(--text-primary);
}

.form-badge {
  @apply text-xs px-2 py-0.5 rounded-full mt-1;
  background: #e74c3c;
  color: #fff;
}

.type-normal { background: var(--normal); }
.type-fire { background: var(--fire); }
.type-water { background: var(--water); }
.type-electric { background: var(--electric); }
.type-grass { background: var(--grass); }
.type-ice { background: var(--ice); }
.type-fighting { background: var(--fighting); }
.type-poison { background: var(--poison); }
.type-ground { background: var(--ground); }
.type-flying { background: var(--flying); }
.type-psychic { background: var(--psychic); }
.type-bug { background: var(--bug); }
.type-rock { background: var(--rock); }
.type-ghost { background: var(--ghost); }
.type-dragon { background: var(--dragon); }
.type-dark { background: var(--dark); }
.type-steel { background: var(--steel); }
.type-fairy { background: var(--fairy); }
</style>
