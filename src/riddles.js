const fortune=(en,cn,a,b,c,yes,why,wcn)=>({q:T(en,cn),opt:[a,b,c],yes,why:T(why,wcn)})
const base=[
 [
 fortune('“How does moonlight slip through my paper scales?”','“我是窗上一尾纸鱼。月光是从哪里钻进我鳞片的？”',
 T('Through the tiny holes between them.','从鳞片间剪出的小孔里。'),T('Through a layer of gold paint.','从鎏金的颜料里。'),T('Through a second sheet of red paper.','从背面贴着的另一层红纸里。'),0,
 'Every little cut lets in a sliver of moonlight.','每剪一处，窗上就多了一线月光。'),
 fortune('“They call me a window flower, but I have fins. How can that be?”','“明明长着鱼鳍，他们怎么都叫我窗花？”',
 T('You have petals hidden in your tail.','你的尾巴里藏着花瓣。'),T('You only swim in spring.','你只在春天游动。'),T('You’re a paper cut on a window.','因为你是贴在窗上的剪纸。'),2,
 'A chuānghuā can have scales, wings or petals. The window gives it its name.','窗花可以有鳞、有翅，也可以有花瓣。名字里的“窗”才是线索。')
 ],
 [
 fortune('A carp slips a New Year wish under your door. What does yú promise?','锦鲤从门缝里送来一封新年贺信。信上只写着一个“鱼”字，藏着哪句祝福？',
 T('May good fortune come your way!','福气临门！'),T('May you have more than enough every year!','年年有余！'),T('May your journey be safe!','一路平安！'),1,
 '鱼 and 余 both sound like yú. The carp carries a wish for plenty.','鱼和余同音。小小一尾鱼，祝你岁岁有余。'),
 fortune('“So you want me to eat fish every day?” What was the carp trying to say?','“所以，你希望我天天吃鱼？”锦鲤到底想说什么？',
 T('I hope you get to swim as far as you like.','愿你像鱼一样自由自在。'),T('Fish sounds like surplus in Mandarin. May you always have some to spare.','鱼和余同音。愿你的日子总有富余。'),T('I hope we can go fishing together soon.','希望我们很快能一起钓鱼。'),1,
 'At the feast, everyone is full and there is still enough for one more guest.','一桌人都吃饱了，桌上还够再招待一位客人。这就是“余”。')
 ],
 [
 fortune('“A bat just flew out of my card! Where’s the good luck?”','“贺卡里飞出了一只蝙蝠！说好的福气藏在哪儿呢？”',
 T('In the last sound of biānfú.','藏在“蝙蝠”的最后一个音里。'),T('In the first sound of biānfú.','藏在“蝙蝠”的第一个音里。'),T('In the shape of its wings.','藏在翅膀的形状里。'),0,
 '蝠 and 福 both sound like fú. A little luck came in on those wings.','蝠和福都读 fú。福气就这样长着翅膀飞来了。'),
 fortune('“Bats still give me the chills.” You’re curious. What do you say?','“我看见蝙蝠还是会发怵。”你有点好奇，想问问缘由。',
 T('Let me explain the pun again.','我再讲一遍谐音吧。'),T('I can send a different card.','我可以再送你一张别的卡。'),T('I get that. What do bats remind you of?','我能理解。蝙蝠让你想起了什么？'),2,
 '“When I was little, one hid in my umbrella. I still check before I open it!”','“小时候有一只躲在我的伞里。现在开伞前，我还会先瞄一眼！”')
 ],
 [
 fortune('The potter hides a wish for safety in a vase. Which two tiles complete the charm?','窑主送给远行的人一只花瓶。哪两块字牌能拼出平安的祝愿？',
 T('屏 and 评','屏与评'),T('苹 and 凭','苹与凭'),T('瓶 and 平','瓶与平'),2,
 '瓶 sounds like 平 in píng’ān. The little vase carries a wish for safety.','花瓶的瓶，平安的平。两个字同读 píng。'),
 fortune('“It’s my first night in a new city.” What note belongs with the vase?','“今晚是我搬来这座城的第一夜。”随花瓶寄去的便笺上写着什么？',
 T('I hope your new place soon feels safe and familiar.','愿新家很快成为让你安心的地方。'),T('May your table always be full.','愿你家中年年有余粮。'),T('May you find adventure around every corner.','愿你转过每个街角都能遇见奇遇。'),0,
 '“I put your vase by the window. I can see it as soon as I turn the key.”','“我把花瓶放在窗边了。一开门就能看见它。”')
 ]]
const extra=[
fortune('“___ happy!” Which little guest can fill the gap?','“___ happy!” 哪位小客人的英文名能补上这个谐音？',T('A butterfly','蝴蝶'),T('A bee','蜜蜂'),T('A bat','蝙蝠'),1,'Bee and be sound alike.','蜜蜂 bee，读起来就像 be。'),
fortune('Find two tiles that sound exactly alike, tone and all.','找出读音和声调完全相同的一对字牌。',T('鱼 yú / 雨 yǔ','鱼 / 雨'),T('瓶 píng / 评 píng','瓶 / 评'),T('福 fú / 富 fù','福 / 富'),1,'瓶 and 评 both sound like píng.','瓶和评都读第二声 píng。'),
fortune('“A bat! Is it Halloween already?” Which reply shares the pun?','“蝙蝠！万圣节这么快就到了？”怎么说才能揭开谐音的小秘密？',T('What an odd question!','这问题好奇怪！'),T('Every bat means the same thing.','蝙蝠在哪儿都一样。'),T('I see why you’d think so! I chose it for the sound fú.','我懂你的联想。我看中的是它名字里的 fú。'),2,'“Oh, so you sent me a little good luck!”','“原来你是来送福的！”'),
fortune('The innkeeper promises yú at dinner. Where is the surplus?','客栈老板说今晚有“余”。余在哪里？',T('Everyone is full and there’s food left.','大家吃饱了，桌上还有菜。'),T('The table is round.','桌子是圆的。'),T('The fish is fresh.','鱼很新鲜。'),0,'There is enough to share with a late guest.','还有一份，留给晚到的客人。'),
fortune('An eye, a heart, then “you.” Read the message.','一只眼睛、一颗爱心，再写上 you。猜猜这封信的内容。',T('I see you.','我看见你。'),T('I love you.','我爱你。'),T('You love art.','你喜欢艺术。'),1,'Eye sounds like I. The heart stands for love.','eye 和 I 同音，爱心代替 love。'),
fortune('The blue vase lost its tag. Which one names the gift and the wish?','青花瓶的签条掉了。哪一张既写了礼物，又写了心愿？',T('A blue and white vase.','一只青花瓶。'),T('Peace and safety.','平平安安。'),T('A vase for a peaceful home.','一只花瓶，愿你阖家平安。'),2,'The potter pairs píng with píng’ān.','窑主托瓶寄平安。'),
fortune('“I can fly at dusk and bring fú to your door.” Who am I?','“暮色里我振翅而来，捎一份 fú 到你门前。”猜猜我是谁？',T('A bat','蝙蝠'),T('A carp','锦鲤'),T('A cricket','蟋蟀'),0,'The last sound of biānfú gives the bat away.','蝙蝠的蝠，泄露了福气的秘密。'),
fortune('Three paper charms await a traveler. Which one whispers píng’ān?','旅人临行前，哪一件纸礼物轻声说着 píng’ān？',T('A leaping carp','跃出水面的鲤鱼'),T('A bat with open wings','展翅的蝙蝠'),T('A vase full of flowers','插满花的瓶子'),2,'The vase is a wish for a safe journey.','临行赠瓶，愿你一路平安。')]

