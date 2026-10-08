import gql from 'graphql-tag'

export const GET_POKEMON_LIST = gql`
  query pokeAPIquery($limit: Int!, $offset: Int = 0) {
    pokemon: pokemon_v2_pokemon(limit: $limit, offset: $offset, order_by: { id: asc }) {
      id
      name
      order
      type: pokemon_v2_pokemontypes {
        type_id
        id
        pokemon_v2_type {
          name
        }
      }
      image: pokemon_v2_pokemonsprites {
        sprites
      }
    }
  }
`

export const GET_POKEMON_LIST_BY_NAME = gql`
  query pokeAPIquerySearch($name: String!, $limit: Int!, $offset: Int = 0) {
    pokemon: pokemon_v2_pokemon(
      where: { name: { _ilike: $name } }
      limit: $limit
      offset: $offset
      order_by: { id: asc }
    ) {
      id
      name
      order
      type: pokemon_v2_pokemontypes {
        type_id
        id
        pokemon_v2_type {
          name
        }
      }
      image: pokemon_v2_pokemonsprites {
        sprites
      }
    }
  }
`

export const GET_DETAIL_POKEMON = gql`
  query pokeAPIqueryDetail($id: Int!) {
    # IDs aren't contiguous (alternate forms start at 10001), so look up the real neighbours
    prev: pokemon_v2_pokemon(where: { id: { _lt: $id } }, order_by: { id: desc }, limit: 1) {
      id
      name
    }
    next: pokemon_v2_pokemon(where: { id: { _gt: $id } }, order_by: { id: asc }, limit: 1) {
      id
      name
    }
    pokemon: pokemon_v2_pokemon(where: { id: { _eq: $id } }) {
      name
      id
      height
      weight
      base_experience
      type: pokemon_v2_pokemontypes {
        id
        pokemon_v2_type {
          name
          efficacy: pokemonV2TypeefficaciesByTargetTypeId {
            damage_factor
            attacking_type: pokemon_v2_type {
              name
            }
          }
        }
      }
      image: pokemon_v2_pokemonsprites {
        sprites
      }
      stats: pokemon_v2_pokemonstats {
        base_stat
        effort
        stat: pokemon_v2_stat {
          name
        }
      }
      abilities: pokemon_v2_pokemonabilities(order_by: { slot: asc }) {
        is_hidden
        slot
        ability: pokemon_v2_ability {
          name
        }
      }
      moves: pokemon_v2_pokemonmoves(
        distinct_on: move_id
        limit: 20
        order_by: [{ move_id: asc }, { level: asc }]
      ) {
        level
        move: pokemon_v2_move {
          name
          accuracy
          power
          pp
          type: pokemon_v2_type {
            name
          }
        }
      }
      forms: pokemon_v2_pokemonforms(where: { is_default: { _eq: false } }) {
        form_name
        is_mega
        pokemon_v2_pokemonformnames(where: { language_id: { _eq: 9 } }) {
          name
        }
      }
      specy: pokemon_v2_pokemonspecy {
        id
        base_happiness
        capture_rate
        gender_rate
        hatch_counter
        is_baby
        is_legendary
        is_mythical
        has_gender_differences
        evolves_from_species_id
        evo: pokemon_v2_evolutionchain {
          id
          pokemon_v2_pokemonspecies(order_by: { id: asc }) {
            id
            name
            evolves_from_species_id
            mons: pokemon_v2_pokemons {
              id
              sprite: pokemon_v2_pokemonsprites {
                sprites
              }
            }
            evo_detail: pokemon_v2_pokemonevolutions {
              min_level
              trigger: pokemon_v2_evolutiontrigger {
                name
              }
              item: pokemon_v2_item {
                name
              }
              known_move: pokemon_v2_move {
                name
              }
            }
          }
        }
        egg_groups: pokemon_v2_pokemonegggroups {
          egg_group: pokemon_v2_egggroup {
            name
          }
        }
        flavor_texts: pokemon_v2_pokemonspeciesflavortexts(
          where: { language_id: { _eq: 9 } }
          limit: 1
        ) {
          flavor_text
        }
        genus: pokemon_v2_pokemonspeciesnames {
          genus
          language_id
        }
      }
    }
  }
`

export default { GET_POKEMON_LIST, GET_POKEMON_LIST_BY_NAME, GET_DETAIL_POKEMON }
