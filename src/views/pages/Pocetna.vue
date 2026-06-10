<script setup lang="ts">
import { onMounted, ref } from 'vue'

const API_URL = 'http://127.0.0.1:5005'

const brojBoraca = ref(0)
const brojEventa = ref(0)

const glavniEvent = ref<any>(null)
const borbeNaEventu = ref<any[]>([])
const prodatoUlaznica = ref(0)

async function ucitajPocetnu() {
  try {
    const [borciRes, eventiRes, borbeRes, ulazniceRes] = await Promise.all([
      fetch(`${API_URL}/borci`),
      fetch(`${API_URL}/eventi`),
      fetch(`${API_URL}/borbe`),
      fetch(`${API_URL}/ulaznice`),
    ])

    const borci = await borciRes.json()
    const eventi = await eventiRes.json()
    const borbe = await borbeRes.json()
    const ulaznice = await ulazniceRes.json()

    brojBoraca.value = Array.isArray(borci) ? borci.length : 0
    brojEventa.value = Array.isArray(eventi) ? eventi.length : 0

    if (Array.isArray(eventi) && eventi.length > 0) {
      glavniEvent.value = eventi[eventi.length - 1]

      borbeNaEventu.value = (Array.isArray(borbe) ? borbe : []).filter(
        (b: any) => Number(b.event_id) === Number(glavniEvent.value.id),
      )

      prodatoUlaznica.value = (Array.isArray(ulaznice) ? ulaznice : [])
        .filter((u: any) => Number(u.event_id) === Number(glavniEvent.value.id))
        .reduce((s: number, u: any) => s + Number(u.kolicina || 0), 0)
    }
  } catch (e) {
    console.log(e)
  }
}

onMounted(async () => {
  await ucitajPocetnu()
})
</script>

<template>
  <v-row class="mb-4">
    <v-col cols="12" md="6">
      <v-card>
        <v-card-title>Broj boraca</v-card-title>
        <v-card-text class="text-h4">{{ brojBoraca }}</v-card-text>
      </v-card>
    </v-col>

    <v-col cols="12" md="6">
      <v-card>
        <v-card-title>Broj eventa</v-card-title>
        <v-card-text class="text-h4">{{ brojEventa }}</v-card-text>
      </v-card>
    </v-col>
  </v-row>

  <v-card v-if="glavniEvent">
    <v-card-title>Posljednji event: {{ glavniEvent.naziv }}</v-card-title>
    <v-card-subtitle>
      Datum: {{ glavniEvent.datum }} | Lokacija: {{ glavniEvent.lokacija }}
    </v-card-subtitle>

    <v-card-text>
      <p><strong>Prodato ulaznica:</strong> {{ prodatoUlaznica }}</p>

      <p class="mb-2"><strong>Borbe na eventu:</strong></p>
      <v-list density="compact" v-if="borbeNaEventu.length > 0">
        <v-list-item
          v-for="borba in borbeNaEventu"
          :key="borba.id"
          :title="`${borba.borac1_ime} vs ${borba.borac2_ime}`"
          :subtitle="`Kategorija: ${borba.kategorija || '-'} | Runde: ${borba.runde ?? borba.redoslijed ?? '-'}`"
        />
      </v-list>
      <p v-else>Nema dodanih borbi za ovaj event.</p>
    </v-card-text>
  </v-card>
</template>