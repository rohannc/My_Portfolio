<script setup>
import { computed, ref, useId } from 'vue';

const selected = defineModel({ type: String, required: true });
const props = defineProps({
  label: { type: String, required: true },
  options: { type: Array, required: true }
});

const id = useId();
const labelId = `${id}-label`;
const listId = `${id}-options`;
const open = ref(false);
const activeIndex = ref(0);
const optionId = index => `${id}-option-${index}`;
const selectedIndex = computed(() => props.options.findIndex(option => option.value === selected.value));
const selectedLabel = computed(() => props.options[selectedIndex.value]?.label ?? 'Choose an option');

function toggle() {
  activeIndex.value = Math.max(0, selectedIndex.value);
  open.value = !open.value;
}

function handleClick(event) {
  event.currentTarget.focus({ preventScroll: true });
  toggle();
}

function choose(index) {
  selected.value = props.options[index].value;
  open.value = false;
}

function handleKey(event) {
  const lastIndex = props.options.length - 1;
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      event.preventDefault();
      if (!open.value) toggle();
      else activeIndex.value = Math.min(lastIndex, Math.max(0, activeIndex.value + (event.key === 'ArrowDown' ? 1 : -1)));
      break;
    case 'Home':
    case 'End':
      event.preventDefault();
      if (!open.value) toggle();
      activeIndex.value = event.key === 'Home' ? 0 : lastIndex;
      break;
    case 'Enter':
    case ' ':
      event.preventDefault();
      if (open.value) choose(activeIndex.value);
      else toggle();
      break;
    case 'Escape':
      if (open.value) {
        event.preventDefault();
        event.stopPropagation();
        open.value = false;
      }
      break;
  }
}
</script>

<template>
  <div class="relative grid min-w-0 max-w-full grid-cols-1 gap-1.5">
    <span :id="labelId" class="text-xs font-medium text-slate-300">{{ label }}</span>
    <button type="button" role="combobox" :aria-labelledby="labelId" aria-haspopup="listbox"
      :aria-expanded="open" :aria-controls="listId" :aria-activedescendant="open ? optionId(activeIndex) : undefined"
      :disabled="!options.length"
      class="picker-trigger theme-select contrast-focus flex min-h-11 w-42 max-w-full items-center justify-between gap-2 rounded-lg border bg-slate-900 px-3 text-left text-sm font-medium text-slate-100 transition-colors hover:border-cyan-300/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
      :class="open ? 'border-cyan-300/65' : 'border-slate-600'"
      @click="handleClick" @keydown="handleKey" @blur="open = false">
      <span class="truncate">{{ selectedLabel }}</span>
      <span aria-hidden="true" class="theme-select-chevron mr-0.5 size-2 shrink-0 border-r border-b border-cyan-200 transition-transform"
        :class="open ? 'translate-y-0.5 rotate-225' : '-translate-y-0.5 rotate-45'"></span>
    </button>
    <ul v-show="open" :id="listId" role="listbox" :aria-labelledby="labelId"
      class="picker-menu theme-select-menu absolute inset-x-0 top-[calc(100%+0.375rem)] z-30 min-w-full space-y-0.5 rounded-xl border border-cyan-300/25 bg-slate-900 p-1.5 shadow-xl shadow-black/60">
      <li v-for="(option, index) in options" :id="optionId(index)" :key="option.value" role="option"
        :aria-selected="selected === option.value"
        class="flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm"
        :class="[
          index === activeIndex ? 'theme-selection bg-cyan-300/20 text-cyan-50' : 'text-slate-200',
          selected === option.value ? 'font-semibold' : 'font-medium'
        ]"
        @mousemove="activeIndex = index" @mousedown.prevent @click="choose(index)">
        {{ option.label }}
        <span v-if="selected === option.value" aria-hidden="true" class="text-cyan-200">✓</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.picker-trigger,
.picker-menu {
  font-family: inherit;
}
</style>
