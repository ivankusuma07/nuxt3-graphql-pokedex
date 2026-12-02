import gql from 'graphql-tag'

export const GET_POKEMON_LIST = gql`
  query pokeAPIquery($limit: Int!, $offset: Int = 0) {
    pokemon: pokemon(limit: $limit, offset: $offset, order_by: { id: asc }) {
      id
      name
      order
      type: pokemontypes {
        type_id
        id
        type {
          name
        }
      }
      image: pokemonsprites {
        sprites
      }
    }
  }
`

export const GET_POKEMON_LIST_BY_NAME = gql`
  query pokeAPIquerySearch($name: String!, $limit: Int!, $offset: Int = 0) {
    pokemon: pokemon(
      where: { name: { _ilike: $name } }
      limit: $limit
      offset: $offset
      order_by: { id: asc }
    ) {
      id
      name
      order
      type: pokemontypes {
        type_id
        id
        type {
          name
        }
      }
      image: pokemonsprites {
        sprites
      }
    }
  }
`

export const GET_DETAIL_POKEMON = gql`
  query pokeAPIqueryDetail($id: Int!) {
    # IDs aren't contiguous (alternate forms start at 10001), so look up the real neighbours
    prev: pokemon(where: { id: { _lt: $id } }, order_by: { id: desc }, limit: 1) {
      id
      name
    }
    next: pokemon(where: { id: { _gt: $id } }, order_by: { id: asc }, limit: 1) {
      id
      name
    }
    pokemon: pokemon(where: { id: { _eq: $id } }) {
      name
      id
      height
      weight
      base_experience
      type: pokemontypes {
        id
        type {
          name
          efficacy: TypeefficaciesByTargetTypeId {
            damage_factor
            attacking_type: type {
              name
            }
          }
        }
      }
      image: pokemonsprites {
        sprites
      }
      stats: pokemonstats {
        base_stat
        effort
        stat: stat {
          name
        }
      }
      abilities: pokemonabilities(order_by: { slot: asc }) {
        is_hidden
        slot
        ability: ability {
          name
        }
      }
      moves: pokemonmoves(
        distinct_on: move_id
        limit: 20
        order_by: [{ move_id: asc }, { level: asc }]
      ) {
        level
        move: move {
          name
          accuracy
          power
          pp
          type: type {
            name
          }
        }
      }
      forms: pokemonforms(where: { is_default: { _eq: false } }) {
        form_name
        is_mega
        pokemonformnames(where: { language_id: { _eq: 9 } }) {
          name
        }
      }
      specy: pokemonspecy {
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
        evo: evolutionchain {
          id
          pokemonspecies(order_by: { id: asc }) {
            id
            name
            evolves_from_species_id
            mons: pokemons {
              id
              sprite: pokemonsprites {
                sprites
              }
            }
            evo_detail: pokemonevolutions {
              min_level
              trigger: evolutiontrigger {
                name
              }
              item: item {
                name
              }
              known_move: move {
                name
              }
            }
          }
        }
        egg_groups: pokemonegggroups {
          egg_group: egggroup {
            name
          }
        }
        flavor_texts: pokemonspeciesflavortexts(
          where: { language_id: { _eq: 9 } }
          limit: 1
        ) {
          flavor_text
        }
        genus: pokemonspeciesnames {
          genus
          language_id
        }
      }
    }
  }
`

export default { GET_POKEMON_LIST, GET_POKEMON_LIST_BY_NAME, GET_DETAIL_POKEMON }
