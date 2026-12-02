<script lang="ts">
  let { image }: { image: ImageData } = $props();
  function draw(canvas: HTMLCanvasElement) {
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d')?.putImageData(image, 0, 0);
  }
</script>

<canvas
  use:draw
  aria-hidden="true"
  class="h-2xl w-2xl shrink-0 rounded-md object-cover"
></canvas>
