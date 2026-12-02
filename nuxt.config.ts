// https://v3.nuxtjs.org/api/configuration/nuxt.config
import { defineNuxtConfig } from 'nuxt/config'
export default defineNuxtConfig({
  compatibilityDate: '2026-06-11',
  ssr: false,
  experimental: {
    viteEnvironmentApi: true
  },
  modules: ['@nuxtjs/apollo', '@nuxtjs/tailwindcss'],
  apollo: {
    clients: {
      default: {
        httpEndpoint: 'https://graphql.pokeapi.co/v1beta2',
        connectToDevTools: true
      }
    }
  }
})
