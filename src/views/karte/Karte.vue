<script setup lang="ts">
import { onMounted, ref } from 'vue'

const API_URL = 'http://127.0.0.1:5005'

const loading = ref(false)
const eventi = ref<any[]>([])

async function dohvatiAktivneEvente() {
  loading.value = true
  try {
    const res = await fetch(`${API_URL}/eventi`)
    const data = await res.json()

    eventi.value = (Array.isArray(data) ? data : []).filter(
      (e: any) => Number(e.kapacitet) > 0,
    )
  } catch (e) {
    console.log(e)
  } finally {
    loading.value = false
  }
}

async function kupiKartu(event: any) {
  if (Number(event.kapacitet) <= 0) {
    return
  }

  try {
    // 1) upiši kupnju (1 karta)
    await fetch(`${API_URL}/ulaznice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_id: Number(event.id),
        ime_kupca: 'Online kupac',
        email: '',
        kolicina: 1,
        cijena: 0,
      }),
    })

    // 2) smanji dostupne karte (kapacitet) za 1
    await fetch(`${API_URL}/eventi/${event.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        naziv: event.naziv,
        datum: event.datum,
        lokacija: event.lokacija,
        kapacitet: Number(event.kapacitet) - 1,
      }),
    })

    await dohvatiAktivneEvente()
  } catch (e) {
    console.log(e)
  }
}

onMounted(async () => {
  await dohvatiAktivneEvente()
})
</script>

<template>
  <v-card>
    <v-card-title>Aktivni eventi</v-card-title>

    <v-card-text>
      <v-row>
        <v-col cols="12" md="6" v-for="event in eventi" :key="event.id">
          <v-card variant="outlined">
            <v-card-title>{{ event.naziv }}</v-card-title>
            <v-card-subtitle>
              {{ event.datum }} | {{ event.lokacija }}
            </v-card-subtitle>

            <v-card-text>
              Dostupno karata: <strong>{{ event.kapacitet }}</strong>
            </v-card-text>

            <v-card-actions>
              <v-btn color="primary" :loading="loading" @click="kupiKartu(event)">
                Kupi kartu
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>