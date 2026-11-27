(function () {
  'use strict';
  var target = document.getElementById('quotesView');
  if (!target) return;
  var style = document.createElement('style');
  style.textContent = '.quote-image-preview{display:block;width:100%;height:auto;margin:16px 0 4px;border:1px solid var(--line);border-radius:10px}.quote-image-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.quote-image-actions button{flex:1;min-width:110px}.quote-image-note{font-size:12px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  function lines(ctx, text, width) {
    var result = [], line = '';
    String(text).split(/\s+/).forEach(function(word) {
      if (ctx.measureText(line ? line + ' ' + word : word).width > width && line) {
        result.push(line); line = '';
      }
      // Split even a single unusually long product code without clipping.
      for (var ch of word) {
        if (ctx.measureText(line + ch).width > width && line) {
          result.push(line); line = '';
        }
        line += ch;
      }
      line += ' ';
    });
    if (line.trim()) result.push(line.trim());
    return result;
  }
  function draw(data) {
    var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    var font = 'Arial, sans-serif';
    ctx.font = 'bold 36px ' + font;
    var title = lines(ctx, data.title, 780);
    var subtitle = lines(ctx, data.subtitle, 780);
    ctx.font = '28px ' + font;
    var rows = data.items.map(function(item) {
      return {name: lines(ctx, item.name, 510), price: item.price};
    });
    var titleHeight = title.length * 46, subtitleHeight = subtitle.length * 30;
    var rowsHeight = rows.reduce(function(n,r) {return n + Math.max(76, r.name.length * 36 + 28);}, 0);
    canvas.width = 900;
    canvas.height = 140 + titleHeight + subtitleHeight + rowsHeight + 240;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,900,canvas.height);
    ctx.fillStyle = '#17181c'; ctx.fillRect(0,0,900,112);
    ctx.fillStyle = '#ffc107'; ctx.font = 'bold 40px ' + font;
    ctx.fillText('GinPos', 52, 71);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 23px ' + font;
    ctx.textAlign = 'right'; ctx.fillText('BÁO GIÁ COMBO',848,68); ctx.textAlign = 'left';
    var y=165;
    ctx.fillStyle='#202126';ctx.font='bold 36px '+font;
    title.forEach(function(t){ctx.fillText(t,52,y);y+=46;});
    ctx.font='22px '+font;ctx.fillStyle='#656975';
    subtitle.forEach(function(t){ctx.fillText(t,52,y);y+=30;});y+=20;
    rows.forEach(function(r){
      ctx.fillStyle='#202126';ctx.font='28px '+font;
      r.name.forEach(function(t,i){ctx.fillText(t,52,y+i*36);});
      ctx.textAlign='right';ctx.font='bold 28px '+font;ctx.fillText(r.price,848,y);ctx.textAlign='left';
      y+=Math.max(76,r.name.length*36+28);
      ctx.strokeStyle='#e6e7eb';ctx.beginPath();ctx.moveTo(52,y-22);ctx.lineTo(848,y-22);ctx.stroke();
    });
    ctx.fillStyle='#ffc107';ctx.fillRect(36,y,828,96);
    ctx.fillStyle='#17181c';ctx.font='bold 25px '+font;ctx.fillText('TỔNG BỘ',56,y+59);
    ctx.font='bold 42px '+font;ctx.textAlign='right';ctx.fillText(data.total,840,y+63);ctx.textAlign='left';
    y+=140;ctx.fillStyle='#656975';ctx.font='21px '+font;
    ctx.fillText('Bảo hành theo từng thiết bị.',52,y);
    ctx.fillText('Hỗ trợ cài đặt và hướng dẫn sử dụng.',52,y+33);
    return canvas;
  }
  function enhance() {
    target.querySelectorAll('.quote-card').forEach(function(card) {
      var data = {
        title:card.querySelector('h3').textContent,
        subtitle:card.querySelector('.quote-card-top p').textContent,
        items:Array.from(card.querySelectorAll('.quote-line')).map(function(line){return {name:line.querySelector('span').textContent,price:line.querySelector('b').textContent};}),
        total:card.querySelector('.quote-total strong').textContent
      };
      var signature=JSON.stringify(data);
      if(card.dataset.imageSignature===signature) return;
      card.dataset.imageSignature=signature;
      card.querySelectorAll('.quote-image-preview,.quote-image-actions,.quote-image-note').forEach(function(el){el.remove();});
      var canvas=draw(data), preview=document.createElement('img');
      preview.className='quote-image-preview';preview.alt='Ảnh báo giá '+data.title+' — '+data.total;
      preview.src=canvas.toDataURL('image/png');card.querySelector('.quote-card-top').after(preview);
      var png = new Promise(function(resolve,reject){canvas.toBlob(function(blob){if(blob)resolve(blob);else reject(new Error('Không tạo được ảnh'));},'image/png');});
      var actions=document.createElement('div');actions.className='quote-image-actions';
      var copy=document.createElement('button'),download=document.createElement('button'),note=document.createElement('p');
      copy.className='primary yellow';copy.textContent='Sao chép ảnh';download.className='ghost';download.textContent='Tải ảnh PNG';
      note.className='quote-image-note';note.setAttribute('role','status');note.textContent='Ảnh tự cập nhật theo giá combo. Có thể nhấn giữ ảnh để lưu trên điện thoại.';
      copy.onclick=function(){
        if(!navigator.clipboard||!navigator.clipboard.write||typeof ClipboardItem==='undefined'){
          note.textContent='Trình duyệt chưa hỗ trợ sao chép ảnh. Dùng Tải ảnh PNG hoặc nhấn giữ ảnh để lưu.';return;
        }
        copy.disabled=true;
        // Start clipboard.write inside the click gesture (including Safari).
        navigator.clipboard.write([new ClipboardItem({'image/png':png})]).then(function(){note.textContent='Đã sao chép ảnh. Dán vào ứng dụng chat hỗ trợ ảnh.';},function(){note.textContent='Không sao chép được ảnh. Hãy cho phép clipboard hoặc dùng Tải ảnh PNG.';}).finally(function(){copy.disabled=false;});
      };
      download.onclick=function(){png.then(function(blob){var url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='GinPos-'+data.title.replace(/[^a-zA-Z0-9\u00c0-\u1fff]+/g,'-')+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},30000);note.textContent='Đã tạo tệp PNG để tải xuống.';}).catch(function(){note.textContent='Không tạo được tệp ảnh. Vui lòng thử lại.';});};
      actions.append(copy,download);card.append(actions,note);
      var textButton=card.querySelector('[data-action="copy-quote"]');if(textButton)textButton.textContent='Chép nội dung';
    });
  }
  new MutationObserver(enhance).observe(target,{childList:true,subtree:true});
  enhance();
})();
