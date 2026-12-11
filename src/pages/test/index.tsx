import { useState } from 'react';
import BottomSheet from '@/components/BottomSheetProps';

function App() {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ padding: 20 }}>
      <button onClick={() => setOpen(true)}>打开底部弹层</button>

      <BottomSheet visible={open} onClose={() => setOpen(false)}>
        <h3>我是底部弹窗</h3>
        <p>点黑色背景关闭我，点这里不会关</p>
        <button onClick={() => setOpen(false)}>关闭弹窗</button>
        <div style={{ height: 800, marginTop: 10 }}>
          很多内容，会滚动
        </div>
      </BottomSheet>
    </div>
  );
}

export default App;
