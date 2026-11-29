(function(){
 const top=document.querySelector('.jj-top');
 function scrollState(){if(top)top.classList.toggle('visible',window.scrollY>350)}
 window.addEventListener('scroll',scrollState,{passive:true});scrollState();
 if(top)top.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
 const view=document.querySelector('.view-more-button');
 if(view){view.parentElement.addEventListener('click',e=>{if(e.target.closest('.view-more-button')){e.preventDefault();const cards=[...document.querySelectorAll('.jj-card')];const hidden=cards.filter((c,i)=>i>=4&&c.hidden);hidden.forEach(c=>c.hidden=false);if(!hidden.length){cards.forEach((c,i)=>{if(i>=4)c.hidden=true});}view.textContent=hidden.length?'View Less':'View More';}});}
 const help=document.querySelector('.jj-help');if(help)help.addEventListener('click',()=>{const footer=document.querySelector('#site-footer');if(footer)footer.scrollIntoView({behavior:'smooth'});});
})();