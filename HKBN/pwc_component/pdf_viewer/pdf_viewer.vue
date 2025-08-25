<template>
  <div class="pdf-viewer">
    <div class="toolbar">
      <div class="toolbar-inner">
        <div class="page-info">
          <button ref="prevPageBtn" id="prev-page" class="icon-btn" title="上一页 (Ctrl+←)" @click="handlePrePage">
            ‹
          </button>
          <input ref="pageInput" type="number" id="page-input" min="1" value="1" @change="handlePageInput" />
          <span>/</span>
          <span ref="totalPagesSpan" id="total-pages">0</span>
          <button ref="nextPageBtn" id="next-page" class="icon-btn" title="下一页 (Ctrl+→)" @click="handleNextPage">
            ›
          </button>
        </div>

        <div class="divider"></div>

        <div class="zoom-controls">
          <button ref="zoomOutBtn" id="zoom-out" class="icon-btn" title="缩小 (Ctrl+-)" @click="handleZoomOut">
            −
          </button>
          <select ref="zoomSelect" id="zoom-select" title="选择缩放级别" @change="handleZoomSelect">
            <option value="0.25">25%</option>
            <option value="0.5">50%</option>
            <option value="0.75">75%</option>
            <option value="1" selected>100%</option>
            <option value="1.25">125%</option>
            <option value="1.5">150%</option>
            <option value="2">200%</option>
            <option value="2.5">250%</option>
            <option value="3">300%</option>
            <option value="4">400%</option>
            <option value="5">500%</option>
            <option value="fit-width">适应宽度</option>
            <option value="fit-page">适应页面</option>
          </select>
          <button ref="zoomInBtn" id="zoom-in" class="icon-btn" title="放大 (Ctrl++)" @click="handleZoomIn">+</button>
        </div>

        <div class="divider"></div>

        <button ref="rotateLeftBtn" id="rotate-left" class="icon-btn" title="逆时针旋转" @click="handleRotateLeft">
          ↺
        </button>
        <button ref="rotateRightBtn" id="rotate-right" class="icon-btn" title="顺时针旋转" @click="handleRotateRight">
          ↻
        </button>

        <div class="divider"></div>

        <button ref="downloadBtn" id="download-pdf" @click="handleDowdload">Download</button>
        <button ref="fullscreenBtn" id="fullscreen-pdf" @click="handleFullScreen">Full Screen</button>
        <div style="color: white; margin-left: 120px">{{ titleName }}</div>
      </div>
    </div>

    <div ref="container" id="pdf-container" @scroll="handleListenPage">
      <div ref="loading" class="loading" id="loading"></div>
    </div>
  </div>
</template>

<script>
const scriptUrls = [
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.js',
];

export default {
  name: 'PDFViewer',
  props: {
    titleName: {
      type: String,
      default: '',
    },
    pdfUrl: {
      type: String,
      default: '',
    },
    full: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      sucess: 'nope',
      sign: 'none',
      pdfDoc: null,
      currentZoom: 1.5,
      currentRotation: 0,
      currentPage: 1,
      renderMode: 'all',
      currentPdfData: null,
      // 缩放级别数组
      zoomLevels: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5],
      scrollTimeout: null,
    };
  },
  methods: {
    loadScript(url) {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url;
        // script.type = 'module'; // 由于是 mjs 模块，需指定 type="module"
        script.onload = () => {
          this.sign = 'OK';
          console.log(`脚本加载成功: ${url}`);
          resolve();
        };
        script.onerror = () => {
          console.error(`脚本加载失败: ${url}`);
          this.sign = 'error';
          reject(new Error(`Failed to load ${url}`));
        };
        document.head.appendChild(script);
      });
    },
    // 按顺序加载两个脚本（主脚本 → Worker 脚本）
    async loadPdfScripts() {
      try {
        // 1. 先加载主脚本 pdf.min.mjs
        await this.loadScript(scriptUrls[0]);
        // 2. 加载 Worker 脚本后，配置 PDF.js 的 worker 路径
        await this.loadScript(scriptUrls[1]);
        // 3. 配置 worker 路径（关键步骤，否则 PDF.js 可能找不到 worker）
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = scriptUrls[1];
          console.log('PDF.js 初始化完成，已配置 worker 路径');
          this.sucess = 'PDF.js 初始化完成，已配置 worker 路径';
          // 此处可添加 PDF 加载逻辑，例如：
          // loadPdfDocument('example.pdf');
        }
      } catch (error) {
        console.error('脚本加载失败:', error);
      }
    },
    loadPDF(src) {
      console.log('hello');
      this.$refs.loading.style.display = 'block';
      this.$refs.loading.textContent = 'Loading PDF...';
      pdfjsLib
        .getDocument(src)
        .promise.then(pdf => {
          this.pdfDoc = pdf;
          this.currentPdfData = src;
          this.currentPage = 1;
          // 更新UI
          this.$refs.totalPagesSpan.textContent = pdf.numPages;
          this.$refs.pageInput.value = this.currentPage;
          this.$refs.pageInput.max = pdf.numPages;

          //启用控制按钮
          this.updateButtonStates();

          // 渲染页面
          this.renderAllPages();
        })
        .catch(error => {
          console.error('PDF加载失败:', error);
          this.$refs.loading.textContent = 'PDF加载失败，请检查文件';
        });
    },
    updateButtonStates() {
      if (!this.pdfDoc) return;

      this.$refs.prevPageBtn.disabled = this.currentPage <= 1;
      this.$refs.nextPageBtn.disabled = this.currentPage >= this.pdfDoc.numPages;
      this.$refs.downloadBtn.disabled = !this.currentPdfData;
      this.$refs.fullscreenBtn.disabled = !this.currentPdfData;
      // 更新缩放按钮状态
      if (typeof this.currentZoom === 'string') {
        // 适应宽度/页面模式下，两个按钮都可用
        this.$refs.zoomInBtn.disabled = false;
        this.$refs.zoomOutBtn.disabled = false;
      } else {
        const currentZoomValue = parseFloat(this.currentZoom);
        this.$refs.zoomOutBtn.disabled = this.currentZoomValue <= 0.25;
        this.$refs.zoomInBtn.disabled = this.currentZoomValue >= 5;
      }
    },
    renderAllPages() {
      if (!this.pdfDoc) return;
      const container = this.$refs.container;
      container.innerHTML = '';
      this.$refs.loading.style.display = 'none';
      const pageContainers = [];

      for (let i = 1; i <= this.pdfDoc.numPages; i++) {
        const pageContainer = document.createElement('div');
        pageContainer.className = 'page-container';
        pageContainer.id = `page-container-${i}`;

        const pageLabel = document.createElement('div');
        pageLabel.className = 'page-label';
        pageLabel.textContent = `${i}`;

        const canvas = document.createElement('canvas');
        canvas.id = `page-${i}`;

        pageContainer.appendChild(canvas);
        pageContainer.appendChild(pageLabel);
        container.appendChild(pageContainer); // 按顺序添加到DOM

        pageContainers[i - 1] = { container: pageContainer, canvas: canvas };
      }

      for (let i = 1; i <= this.pdfDoc.numPages; i++) {
        this.pdfDoc.getPage(i).then(page => {
          const scale = this.calculateZoom();
          const viewport = page.getViewport({ scale, rotation: this.currentRotation });

          const { canvas } = pageContainers[i - 1];
          const context = canvas.getContext('2d');
          canvas.width = viewport.width;
          canvas.height = viewport.height;

          const renderContext = {
            canvasContext: context,
            viewport: viewport,
          };

          page.render(renderContext);
        });
      }
    },
    // 计算缩放比例
    calculateZoom() {
      if (typeof this.currentZoom === 'string') {
        if (this.currentZoom === 'fit-width') {
          return (this.$refs.container.clientWidth - 40) / 595; // A4 宽度约595pt
        } else if (this.currentZoom === 'fit-page') {
          return Math.min(
            (this.$refs.container.clientWidth - 40) / 595,
            (this.$refs.container.clientHeight - 40) / 842
          );
        }
      }
      return parseFloat(this.currentZoom);
    },
    handleZoomSelect() {
      this.currentZoom = this.$refs.zoomSelect.value;
      if (this.pdfDoc) {
        this.renderAllPages();
      }
      this.updateButtonStates();
    },
    handleZoomIn() {
      if (typeof this.currentZoom === 'string') {
        // 如果是适应宽度/页面模式，切换到100%
        this.updateZoomSelect(1);
        return;
      }
      const currentIndex = this.getCurrentZoomIndex();
      if (currentIndex !== -1 && currentIndex < this.zoomLevels.length - 1) {
        this.updateZoomSelect(this.zoomLevels[currentIndex + 1]);
      } else if (currentIndex === -1) {
        // 如果当前缩放不在预设级别中，找到最接近的更大级别
        const currentZoomValue = parseFloat(this.currentZoom);
        const nextLevel = this.zoomLevels.find(level => level > currentZoomValue);
        if (nextLevel) {
          this.updateZoomSelect(nextLevel);
        }
      }
    },
    handleZoomOut() {
      if (typeof this.currentZoom === 'string') {
        // 如果是适应宽度/页面模式，切换到100%
        this.updateZoomSelect(1);
        return;
      }

      const currentIndex = this.getCurrentZoomIndex();
      if (currentIndex !== -1 && currentIndex > 0) {
        this.updateZoomSelect(this.zoomLevels[currentIndex - 1]);
      } else if (currentIndex === -1) {
        // 如果当前缩放不在预设级别中，找到最接近的更小级别
        const currentZoomValue = parseFloat(this.currentZoom);
        const prevLevel = this.zoomLevels
          .slice()
          .reverse()
          .find(level => level < currentZoomValue);
        if (prevLevel) {
          this.updateZoomSelect(prevLevel);
        }
      }
    },
    getCurrentZoomIndex() {
      const currentZoomValue = parseFloat(this.currentZoom);
      return this.zoomLevels.findIndex(level => level === currentZoomValue);
    },
    //更新缩放选择器
    updateZoomSelect(zoomValue) {
      this.currentZoom = zoomValue;
      this.$refs.zoomSelect.value = zoomValue;
      if (this.pdfDoc) {
        this.renderAllPages();
      }
      this.updateButtonStates();
    },
    //逆时针旋转
    handleRotateLeft() {
      this.currentRotation = (this.currentRotation - 90) % 360;
      if (this.pdfDoc) this.renderAllPages();
    },
    //顺时针旋转
    handleRotateRight() {
      this.currentRotation = (this.currentRotation + 90) % 360;
      if (this.pdfDoc) this.renderAllPages();
    },
    //上一页
    handlePrePage() {
      if (this.currentPage > 1) {
        this.currentPage--;
        this.$refs.pageInput.value = this.currentPage;
        this.scrollToPage(this.currentPage);
        this.updateButtonStates();
      }
    },
    //下一页
    handleNextPage() {
      if (this.currentPage < this.pdfDoc.numPages) {
        this.currentPage++;
        this.$refs.pageInput.value = this.currentPage;
        this.scrollToPage(this.currentPage);
        this.updateButtonStates();
      }
    },
    //页码变化滚动指定页码
    handlePageInput() {
      const page = parseInt(this.$refs.pageInput.value);
      if (page >= 1 && page <= this.pdfDoc.numPages) {
        this.currentPage = page;
        this.scrollToPage(this.currentPage);
        this.updateButtonStates();
      } else {
        this.$refs.pageInput.value = this.currentPage;
      }
    },
    //滚动定位到某一页的位置
    scrollToPage(pageNum) {
      if (!this.pdfDoc || pageNum < 1 || pageNum > this.pdfDoc.numPages) return;
      const pageContainer = document.getElementById(`page-container-${pageNum}`);
      if (pageContainer) {
        // 计算目标页面在PDF容器中的位置
        const containerRect = this.$refs.container.getBoundingClientRect();
        const pageRect = pageContainer.getBoundingClientRect();
        // 计算需要滚动的距离（相对于PDF容器）
        const scrollTop = this.$refs.container.scrollTop + (pageRect.top - containerRect.top);
        // 只在PDF容器内部滚动，不影响外部页面
        this.$refs.container.scrollTo({
          top: scrollTop,
          behavior: 'smooth',
        });
      }
    },
    handleListenPage() {
      clearTimeout(this.scrollTimeout);
      this.scrollTimeout = setTimeout(() => {
        const visiblePage = this.getCurrentVisiblePage();
        if (visiblePage !== this.currentPage) {
          this.currentPage = visiblePage;
          this.$refs.pageInput.value = this.currentPage;
          this.updateButtonStates();
        }
      }, 150);
    },
    getCurrentVisiblePage() {
      if (!this.pdfDoc) return 1;

      const containerRect = this.$refs.container.getBoundingClientRect();
      const containerTop = containerRect.top;
      const containerCenter = containerTop + containerRect.height / 2;

      let closestPage = 1;
      let closestDistance = Infinity;

      for (let i = 1; i <= this.pdfDoc.numPages; i++) {
        const pageContainer = document.getElementById(`page-container-${i}`);
        if (pageContainer) {
          const pageRect = pageContainer.getBoundingClientRect();
          const pageCenter = pageRect.top + pageRect.height / 2;
          const distance = Math.abs(pageCenter - containerCenter);
          if (distance < closestDistance) {
            closestDistance = distance;
            closestPage = i;
          }
        }
      }
      return closestPage;
    },
    handleDowdload() {
      if (this.currentPdfData) {
        const link = document.createElement('a');
        if (typeof this.currentPdfData === 'string') {
          link.href = this.currentPdfData;
        } else {
          const blob = new Blob([this.currentPdfData.data], { type: 'application/pdf' });
          link.href = URL.createObjectURL(blob);
        }
        link.download = 'document.pdf';
        link.click();
      }
    },
    handleFullScreen() {
      window.open(this.full, '_blank');
    },
  },
  watch: {
    pdfUrl: {
      handler(newUrl) {
        console.log('pdfUrl 变化:', newUrl);
        if (newUrl && window.pdfjsLib) {
          console.log('开始加载PDF:', newUrl);
          this.loadPDF(newUrl);
        } else if (newUrl && !window.pdfjsLib) {
          console.log('PDF.js 还未加载完成，等待...');
        }
      },
      immediate: false, // 不立即执行，因为mounted中已经加载了
    },
  },
  created() {
    // this.loadPdfScripts();
    // console.log(pdfjs);
  },
  async mounted() {
    await this.loadPdfScripts();
    if (this.pdfUrl) {
      this.loadPDF(this.pdfUrl);
    }
  },
};
</script>

<style lang="less">
.pdf-viewer {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  margin: 0 auto;
  position: relative;
  background-color: #3c3c3c;
  border-radius: 8px;
}
.toolbar {
  height: 68px;
  display: flex;
  padding: 10px 60px 10px 60px;
  background-color: #3c3c3c;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}

.toolbar-inner {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #000000;
  flex-wrap: wrap;
  width: 100%;
  min-height: 32px;
  border: 1px solid #000000;
  border-radius: 6px;
  padding: 8px 12px;
}
.toolbar-inner button {
  padding: 6px 12px;
  border: none;
  background: rgba(255, 255, 255, 0.12);
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s ease;
  height: 34px;
  font-weight: 500;
}
.toolbar-inner button:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
.toolbar-inner button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.toolbar-inner input,
.toolbar-inner select {
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.12);
  color: white;
  font-size: 13px;
  transition: all 0.2s ease;
}
.toolbar-inner input:focus,
.toolbar-inner select:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
}
.toolbar-inner input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}
.toolbar-inner select option {
  background: #4a4a4a;
  color: white;
}
.page-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.9);
}
.page-info input {
  text-align: center;
}

/* 隐藏数字输入框的上下箭头 */
input[type='number']::-webkit-outer-spin-button,
input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

input[type='number'] {
  -moz-appearance: textfield;
}

.divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.2);
  margin: 0 8px;
}
.pdf-out {
  /* width: 100%; */
  height: 100%;
  padding: 0 60px 0 60px;
  background-color: #3c3c3c;
  overflow: auto;
  /* scrollbar-width: thin; */
  scrollbar-color: #888 transparent;
  border-right: 10px solid transparent;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
}
// #pdf-container {
//   flex: 1;
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   height: 100%;
//   /* overflow: auto; */

//   background-color: #3c3c3c;
//   position: relative;
//   text-align: center;
// }
#pdf-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  overflow: auto;
  margin-left: 60px;
  margin-right: 60px;
  background-color: #3c3c3c;
  position: relative;
  text-align: center;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
}
#pdf-container.drag-over {
  // background: linear-gradient(135deg, #5a6063 0%, #4e5356 100%);
}
#pdf-container::-webkit-scrollbar {
  width: 8px;
}
#pdf-container::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}
#pdf-container::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
}
#pdf-container::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
.page-container {
  text-align: center;
  margin-bottom: 24px;
  max-width: 100%;
}
.page-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 12px;
  margin-bottom: 0;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
canvas {
  display: block;
  margin: 0 auto;
  background: white;
  border-radius: 4px;
}
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  font-weight: 500;
}
.loading::before {
  content: '📄';
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.6;
}
.icon-btn {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font-size: 16px;
  border-radius: 50%;
}
.icon-btn:hover:not(:disabled) {
  border-radius: 50%;
  transform: translateY(-1px) scale(1.05);
}
.zoom-controls {
  display: flex;
  align-items: center;
  gap: 4px;
}
.file-input-wrapper {
  position: relative;
  overflow: hidden;
  display: inline-block;
}
#file-input {
  position: absolute;
  left: -9999px;
}

// /* 响应式设计 */
// @media (max-width: 1200px) {
//   .pdf-viewer {
//     width: 90%;
//   }
// }

// @media (max-width: 768px) {
//   .pdf-viewer {
//     width: 95%;
//     height: 120vh;
//   }
//   .toolbar {
//     padding: 10px 16px;
//   }
//   .toolbar-inner {
//     gap: 6px;
//   }
//   .toolbar-inner button,
//   .toolbar-inner input,
//   .toolbar-inner select {
//     height: 32px;
//     font-size: 12px;
//   }
//   .page-info input {
//     width: 45px;
//   }
// }

// @media (max-width: 480px) {
//   body {
//     padding: 10px;
//   }
//   .pdf-viewer {
//     width: 100%;
//     height: 100vh;
//   }
//   .toolbar {
//     padding: 12px;
//     border-radius: 8px 8px 0 0;
//   }
//   .toolbar-inner {
//     flex-direction: column;
//     align-items: stretch;
//     gap: 8px;
//   }
//   .toolbar-inner > * {
//     justify-content: center;
//   }
//   #pdf-container {
//     border-radius: 0 0 8px 8px;
//   }
// }
</style>
