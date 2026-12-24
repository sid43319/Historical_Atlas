const GE='German Empire',AH='Austria-Hungary',OT='Ottoman Empire',RE='Russian Empire',RR='Russian Republic',FR='French Third Republic',BR='British Empire',US='United States of America',PL='Second Polish Republic',HJ='Kingdom of Hejaz',WR='Weimar Republic';
const box=(a,b,c,d)=>p=>p.x>=a&&p.x<=b&&p.y>=c&&p.y<=d;
// Which kind of world the answers lead to. from: first map date that shows the settlement
const world=G=>{
  if(G.cheque!=='real'||G.serbia!=='real')return{k:'peace',from:1915};
  if(G.enter==='out'&&G.late==='mediate')return{k:'early',from:1916};
  if(G.enter==='out'&&G.late==='lend')return{k:'win',from:1920};
  if(G.note==='terms'||G.talks==='wilson'||G.money==='press')return{k:'draw',from:1917};
  if(G.talks==='east')return{k:'east',from:1917};
  if(G.plan!=='real')return{k:G.spring==='real'?'win':'east',from:1920};
  if(G.uboat!=='real')return{k:G.spring==='real'?'win':G.spring==='dig'?'lite':'east',from:1920};
  if(G.spring==='offer'||G.join!=='real')return{k:'east',from:1920};
  return{k:'allied',from:1920}};
// Britain out of the war at this date
const neutral=(G,y)=>G.plan!=='real'||(G.enter==='out'&&(G.late!=='real'||y<1916));
// Lenin's party takes power unless something important changed first
const red=G=>G.command!=='duma'&&G.stay==='real'&&G.land==='real';
const newRussia=G=>!red(G)||G.brest==='fight'||G.lusitania==='war';
const atWar=G=>world(G).k!=='peace';

export default {
  war:true,title:'The First World War',short:'1914 to 1918',lead:GE,view:{lon:18,lat:49,zoom:3.6},
  follow:[GE,WR,AH,RE,RR,OT,FR],
  intro:'In June 1914 a Bosnian Serb student shot the heir to Austria-Hungary in Sarajevo. Europe’s great powers were tied together in two rival groups, and each government had only weeks to decide what to do. Pick one and make its choices.',
  camps:[{name:'Allied Powers',short:'Allies'},{name:'Central Powers',short:'Central Powers'}],
  camp({y,G}){
    const w=world(G),n=neutral(G,y),done=y>=w.from,gr=y>=1925?'Second Hellenic Republic':'Kingdom of Greece';
    if(w.k==='peace')return y>1914?{a:[FR,RE,BR,...(G.cheque==='belgrade'||G.serbia==='hold'?[]:['Kingdom of Serbia'])],b:[GE,AH,'Kingdom of Italy']}:{a:[FR,RE,BR,'Kingdom of Serbia'],b:[GE,AH]};
    if(done){
      if(w.k==='allied'){
        const a=[FR,BR,'Kingdom of Italy',...(y===1920||G.league!=='real'?[US]:[]),'Kingdom of Belgium','Kingdom of Romania',PL,'Czechoslovakia','Kingdom of Yugoslavia',gr];
        if(newRussia(G)&&G.stay!=='leave'&&G.brest!=='fight')a.splice(2,0,G.command==='duma'?RE:RR);
        return{a,b:[WR,'Republic of Austria','Kingdom of Hungary','Kingdom of Bulgaria',G.front==='alex'||y===1920?OT:'Republic of Turkey']}}
      if(w.k==='draw')return{a:[FR,...(n?[]:[BR,'Kingdom of Italy']),RR,'Kingdom of Belgium','Kingdom of Serbia'],b:[GE,AH,OT,'Kingdom of Bulgaria']};
      if(w.k==='early')return{a:[FR,RE],b:[GE,AH,OT,'Kingdom of Bulgaria']};
      if(y>=1920)return{a:[FR,...(n?[]:[BR,'Kingdom of Italy','Kingdom of Belgium'])],b:[GE,AH,OT,'Kingdom of Bulgaria']}}
    // the war years
    const rus=y===1917&&G.command!=='duma'?RR:y===1918?(newRussia(G)&&G.stay!=='leave'&&G.brest==='real'?(G.command==='duma'?RE:RR):null):RE;
    const a=[FR],b=[GE,AH];if(!n)a.push(BR);if(rus)a.push(rus);if(y<1916)a.push('Kingdom of Serbia','Kingdom of Montenegro');if(y===1918&&!n)a.push('Kingdom of Serbia');
    if(y===1914&&G.plan==='real')a.push('Kingdom of Belgium');
    if(!n){if(y>1914)a.push('Kingdom of Italy');a.push('Empire of Japan');if(y===1916)a.push('Kingdom of Romania');if(y>=1916)a.push('Portuguese Republic',HJ);if(y>=1917)a.push('Kingdom of Greece')}
    if((y>=1917&&G.uboat==='real'&&G.join==='real'&&!n&&G.talks==='real')||(G.lusitania==='war'&&y>=1915))a.splice(2,0,US);
    if(y>1914&&!(G.front==='alex'&&y>=1917))b.push(OT);if(y>1914)b.push('Kingdom of Bulgaria');
    return{a,b}},
  watch:[
    {year:1914,title:'Two shots in Sarajevo',text:'On 28 June 1914 Gavrilo Princip kills Archduke Franz Ferdinand and his wife Sophie. Austria-Hungary attacks Serbia a month later, and within a week alliances pull in Russia, Germany, France and Britain.'},
    {year:1915,title:'The trenches close',text:'Germany’s rush through Belgium is stopped at the Marne, close to Paris. A line of trenches soon runs from the North Sea to Switzerland. Italy joins the Allies, Bulgaria joins Germany, and an Allied landing at Gallipoli fails.'},
    {year:1916,title:'Verdun and the Somme',text:'Two battles in France kill or wound well over a million and a half men and barely move the line. In the east a Russian offensive nearly breaks Austria-Hungary, and Romania joins the Allies.'},
    {year:1917,title:'Russia cracks, America arrives',text:'The Tsar gives up his throne in March. In April the United States declares war after Germany orders its submarines to sink ships without warning. In November Lenin’s Bolsheviks take power in Petrograd.'},
    {year:1918,title:'The peace of Brest-Litovsk',text:'In March Russia leaves the war and signs away Poland, the Baltic lands and Ukraine. Germany moves troops west for one great attack. It gains ground, then stalls.'},
    {year:1918,title:'The guns stop',text:'From August the Allies push the Germans back while their partners give up one by one. The Kaiser flees, and the armistice begins at 11 in the morning on 11 November 1918.'},
    {year:1920,title:'A new map',text:'Four empires are gone: the German, Austrian, Russian and Ottoman thrones are empty or powerless. Poland returns, Czechoslovakia and Yugoslavia are new, and Britain and France divide the Arab lands. The American Senate turns down the League of Nations.'},
    {year:1935,title:'An unfinished peace',text:'Germany is under Hitler, who promises to tear up the Treaty of Versailles. In March 1935 he announces that the army will grow far beyond its limits.'}],
  roles:[
    {id:'germany',state:GE,name:'Germany',brief:'You have the strongest army in Europe, and rivals on both sides of you. Your one firm ally, Austria-Hungary, wants to know if you will stand behind it.'},
    {id:'britain',state:BR,name:'Britain',brief:'You rule the seas and a quarter of the world, but your army is small. You have promised France friendship, though not in writing that you would fight.'},
    {id:'russia',state:RE,name:'Russia',brief:'You are Tsar Nicholas II, with the largest army in the world and a country that rose against you nine years ago. Serbia, a small Slavic friend, is asking for help.'},
    {id:'usa',state:US,name:'United States',brief:'You are President Woodrow Wilson. The war is an ocean away, and most Americans want to keep it there, but your farms and factories are selling to Europe.'}],
  decisions:[
    // Germany
    {id:'cheque',role:'germany',year:1914,q:'What do you tell Austria-Hungary?',
      scene:'It is July. A letter from the old emperor in Vienna is on your desk. He wants to punish Serbia for the murder of his heir, and he knows Russia may step in. He will not move without you.',
      o:[['real','Promise full support, whatever comes','Austria-Hungary is your only sure ally. If it looks weak now, it may fall apart and leave you alone. Russia’s army also grows stronger every year.','Vienna sends Serbia demands it can hardly accept, and then declares war. Russia calls up its army, and you declare war on Russia and France.'],
        ['belgrade','Back a short strike that stops in Belgrade','Austria can take the Serbian capital, hold it as a pledge and then talk. It saves its honour, and Russia has less reason to fight.','Austrian troops cross the river, take Belgrade and halt. After three tense weeks the powers meet, and Serbia is made to accept Austrian inspectors.'],
        ['no','Refuse, and call for a conference','Britain has offered to help settle this around a table, as it did in the Balkans last year. The murder of one man is not worth a war of millions.','Vienna is furious but dares not face Russia alone. Serbia hands over some of the plotters, and the armies stay in their barracks.']]},
    {id:'navy',role:'germany',year:1916,when:G=>G.cheque!=='real',q:'What do you do about the race with Britain at sea?',
      scene:'Europe is at peace, but it is an armed peace. Your battle fleet is the second largest in the world. London has hinted before that it would like a limit on new battleships.',
      o:[['real','Keep building','A great trading nation needs a great fleet. Slow down now, and Britain will always be able to cut you off from the sea.','The shipyards stay busy. Britain builds more in reply and stays close to France and Russia.'],
        ['deal','Offer a limit on battleships','The money is needed for the army and for wages. If Britain stops fearing you, it has less reason to stand with your rivals.','Talks take a year. Both sides cut their plans, and British ministers begin to speak of Germany as a partner.']]},
    {id:'reform',role:'germany',year:1917,when:G=>G.cheque!=='real',q:'Who should the German government answer to?',
      scene:'The Social Democrats are the largest party in parliament. They want ministers chosen by parliament, and fair voting in Prussia, where rich men’s votes count for more.',
      o:[['real','The Kaiser keeps the last word','The empire became rich and strong this way. Party quarrels could weaken it while rivals are watching on two sides.','The reforms are put off. Strikes grow, and the generals keep their direct line to the throne.'],
        ['share','Let parliament choose the ministers','Workers who have a say have less reason to rebel. Britain’s king gave up this power long ago and still has his crown.','A new government is formed from the biggest parties. The army budget now has to be argued for in public.']]},
    {id:'plan',role:'germany',year:1914,when:G=>G.cheque==='real',q:'Russia is calling up its army. Where do your armies go?',
      scene:'It is 1 August. France is Russia’s ally and will probably fight too. The only finished plan sends seven of your eight armies west. Belgium, on the short road to Paris, is neutral, and Britain has promised to protect it.',
      o:[['real','Through Belgium into France','Russia needs weeks to get ready. If France is beaten in that time, you never have to fight on both sides at once.','Belgium fights back, and Britain declares war. The advance is stopped at the Marne, and both sides dig in.'],
        ['east','Hold in the west and strike Russia first','The border with France is short and well fortified, so few men can hold it. Leave Belgium alone and Britain may stay out.','The rail timetable has to be torn up, which costs weeks. Britain’s cabinet is split and does not declare war, while your armies push deep into Poland and Lithuania.'],
        ['forts','At France, but only over the shared border','You keep the time gained by striking first and still respect Belgium. Heavy guns have become strong enough to crack forts.','The French forts hold and the attack bogs down in the hills of Lorraine. Britain’s cabinet is split and stays out.']]},
    {id:'note',role:'germany',year:1916,when:G=>G.cheque==='real',q:'Do you offer peace, and on what terms?',
      scene:'It is December, the third winter of the war. Your troops stand on enemy soil, but no enemy has given up. Bread is rationed at home. President Wilson of the United States wants to help the two sides talk.',
      o:[['real','Offer talks, but do not name your terms','Naming terms shows your hand before the bargaining starts. The offer alone may split your enemies and calm the people at home.','The other side calls the offer empty and turns it down before the year is out.'],
        ['terms','Name them: old borders in the west, a free Poland','A clear and modest offer is hard to refuse in public. Wilson can press the other side, and you still end the war unbeaten.','The generals protest, but Wilson takes up the offer. After months of argument a conference meets in neutral Holland.'],
        ['none','Offer nothing and press on','Any offer looks like weakness. Russia is short of everything, and your lines have held for two years.','No note is sent. The war goes on into its third year with nobody asking for terms.']]},
    {id:'uboat',role:'germany',year:1917,when:G=>G.cheque==='real'&&G.plan==='real'&&G.note!=='terms',q:'How should your submarines be used?',
      scene:'Britain’s navy keeps food and raw materials from reaching you. It is January, and your admirals want to sink every ship near Britain without warning, neutral ones too. American lives and ships would be at risk.',
      o:[['real','Sink every ship on sight','The navy has done the sums: 600,000 tons a month, and Britain must give in within five months. American soldiers could not arrive in time.','Losses at sea soar, but Britain does not starve. The United States declares war in April.'],
        ['limit','Keep to the rules and spare neutral ships','You are already fighting three great powers. The Americans lend and sell to your enemies, but they do not send soldiers.','The admirals are bitter. America stays out, and Allied buying there slows down as their money runs short.']]},
    {id:'spring',role:'germany',year:1918,when:G=>G.cheque==='real'&&G.note!=='terms',q:'Russia is out of the war. What now?',
      scene:'The new rulers in Petrograd have stopped fighting, and dozens of your divisions can move west. Your people are hungry and your allies are tired. This may be the last time you have the numbers.',
      o:[['real','Throw everything into an attack in the west','The enemy is tired and you finally have more men. Waiting only makes you hungrier and weaker.','The first weeks bring the biggest gains since 1914.'],
        ['offer','Offer the west its old borders and keep the east','You are at your strongest today, so the price will never be better. The east has the grain you need.','The offer splits your enemies. After a summer of secret talks, the guns in the west fall silent.'],
        ['dig','Dig in and wait them out','Attackers have lost far more men than defenders in this war. Make every mile cost too much and they will have to talk.','Your troops pull back to shorter, stronger lines. The war goes on into 1919.']]},
    // Britain
    {id:'enter',role:'britain',year:1914,q:'German troops are entering Belgium. What do you do?',
      scene:'It is 4 August. Your cabinet has argued for days, and two ministers have resigned. Britain signed a promise to protect Belgium in 1839. Your army can send about 100,000 men at once. Germany has about a million and a half in the west.',
      o:[['real','Declare war and send the army to France','A promise is a promise. If Germany beats France, it will hold the ports across the Channel and then turn to you.','The small army lands within two weeks and helps to stop the Germans at the Marne.'],
        ['sea','Declare war, but fight only at sea','Your navy is your real strength. It can cut off Germany’s trade, while France and Russia have the soldiers.','The blockade begins. In France the line bends further back, and the Germans take the Channel coast.'],
        ['out','Stay out of it','No British soldier has to die for a quarrel in the Balkans. A country with money and ships can do more as a referee.','Trade goes on and London is calm. France and Russia fight alone, and the Germans reach the Channel.']]},
    {id:'late',role:'britain',year:1915,when:G=>G.enter==='out',q:'France is asking for help again. What is your answer?',
      scene:'The French held Paris, but the Germans have Calais and Boulogne. From Dover you can hear the guns. France is short of coal, steel and money.',
      o:[['real','Join the war with a new, large army','You have had time to train. If France goes under, you face Germany alone from across the Channel.','Hundreds of thousands of volunteers cross to France that summer, and the line holds.'],
        ['lend','Send loans and weapons, but no men','Your factories can keep France fighting. A long war is won with shells and steel, and that you can give.','Ships full of shells cross every night. France fights on, but its last young men are being called up.'],
        ['mediate','Offer to host peace talks in London','You are the only great power both sides still speak to. Each has learned that quick victory is out of reach.','Both sides send delegates by the winter. In early 1916 they sign, and nobody goes home happy.']]},
    {id:'front',role:'britain',year:1915,when:G=>G.enter!=='out',q:'The trenches in France are stuck. Where do you strike next?',
      scene:'Barbed wire and machine guns stop every attack in France. The Ottoman Empire has joined Germany, and Russia is asking for help. You have ships and fresh troops from Australia, New Zealand and India.',
      o:[['real','Force the Dardanelles towards Constantinople','Take the capital and the Ottomans are out. The sea road to Russia opens, and Balkan states may join you.','The ships are stopped by mines, and the troops are pinned to the beaches of Gallipoli. After eight months they leave.'],
        ['alex','Land at Alexandretta, where the railways meet','A small landing here cuts off all the Ottoman armies in the Arab lands. The coast is weakly held, though France sees the area as its own.','The landing succeeds, and the railway south is cut. France complains loudly, but the Ottoman armies in Syria and Iraq run short of everything.'],
        ['west','Put every man and gun into France','The war will be won or lost where the main German army stands. Side shows only spread you thin.','More men and shells go to Flanders. The attacks take a few villages and cost tens of thousands of lives.']]},
    {id:'ireland',role:'britain',year:1916,q:'What do you do with the leaders of the Dublin rising?',
      scene:'At Easter about 1,500 rebels seized buildings in Dublin and declared an Irish republic. After six days the city centre is in ruins and they have given up. Many Dubliners jeered them. Parliament passed self-government for Ireland in 1914, but put it on hold.',
      o:[['real','Try them in secret and shoot the leaders','They rose with German weapons on the way, at a dangerous time for you. Letting it pass would invite another rising.','Sixteen men are executed over the next months. The mood in Ireland turns, and the rebels become heroes.'],
        ['mercy','Prison only, and start Home Rule now','Most Irish people did not back the rebels. Do not hand them martyrs, and keep the promise already passed by Parliament.','The leaders go to jail. A parliament opens in Dublin, with the north-east allowed to stay out for now.']]},
    {id:'talks',role:'britain',year:1916,when:G=>!(G.enter==='out'&&G.late!=='real'),q:'Do you go for a peace without victory?',
      scene:'It is December. This year’s battles in France have killed or wounded over a million men on both sides. You are paying for the war with American loans that may soon dry up. A former foreign secretary has told the cabinet the war could destroy the world it is meant to save.',
      o:[['real','Refuse, and fight until Germany is beaten','Germany still holds Belgium. A draw now would reward it and leave your children to fight the same war again.','You tell Washington that the time is not right. The war goes on, with more guns and tighter rules at home.'],
        ['wilson','Accept President Wilson’s peace table','Going back to the borders of 1914 frees Belgium without another battle. Wilson can lean on both sides with his money.','France follows, because it cannot go on without your loans. Fighting stops in the spring of 1917.'],
        ['east','Quietly offer Germany a deal','If it leaves Belgium and France, let it look for its gains in the east. Your own interest is the Channel, not Poland.','The west is cleared by the autumn. Russia, left alone by its friends, breaks apart.']]},
    {id:'arab',role:'britain',year:1920,when:G=>G.talks==='real'&&!(G.enter==='out'&&G.late!=='real'),q:'What happens to the Arab lands?',
      scene:'The Ottomans are beaten. You promised the Arabs a state if they rose against the Sultan. You also agreed in secret to share the area with France, and you promised to support a Jewish national home in Palestine. These promises do not fit together.',
      o:[['real','Divide them with France','France lost over a million men and expects its share. You need the road to India and the oil of Iraq in safe hands.','France takes Syria and Lebanon, and you take Iraq and Palestine. Revolts break out in both zones.'],
        ['king','Back one Arab kingdom','Your word was given, and Arab troops fought beside yours. One friendly king is cheaper than a dozen garrisons.','Hussein of Mecca is recognised as king from the Hejaz to Iraq, with British advisers and British oil contracts.'],
        ['syria','Let the Arabs keep Syria, and run the rest','Faisal already sits in Damascus with his own army and parliament. France has no troops there strong enough to stop you both.','Faisal keeps his throne in Damascus. Paris is furious, and the friendship between you cools for years.']]},
    // Russia
    {id:'serbia',role:'russia',year:1914,q:'Austria-Hungary has declared war on Serbia. What do you order?',
      scene:'It is 29 July. Austrian guns are firing on Belgrade. Your generals say the army must be called up everywhere or not at all. Your cousin the Kaiser sends telegrams asking you to wait. If Russia’s army gathers on his border, Germany will treat it as a threat.',
      o:[['real','Call up the whole army','Russia gave way over Bosnia in 1909 and was laughed at. If war comes and you are not ready, you may lose it in the first month.','Germany demands that you stop within twelve hours, then declares war. France and Britain come in on your side.'],
        ['part','Call up only the troops facing Austria','It shows Vienna that you mean it without pointing a gun at Berlin. That leaves the Kaiser room to calm his ally.','The staff officers despair, but the telegrams keep going back and forth. Austria stops at Belgrade, and a conference settles the rest.'],
        ['hold','Tell Serbia to give way, and arm for later','Your army plan will not be finished until 1917. In three years nobody will dare to push you.','Serbia accepts Austrian inspectors. Crowds in Petersburg shout that you have sold out the Slavs.']]},
    {id:'rule',role:'russia',year:1915,when:G=>G.serbia!=='real',q:'The Duma wants real power. What do you say?',
      scene:'There is no war, but there are strikes in every big city. The Duma, the elected parliament you allowed after the unrest of 1905, wants ministers it can trust and dismiss.',
      o:[['real','Send it home when it asks too much','You swore to hand your son the throne as you received it. Weak rule brought chaos in 1905.','The hall is locked for months. The police grow busier, and moderate men stop hoping for change from above.'],
        ['share','Let it approve the ministers','Then failures are theirs as well as yours. A tsar above politics is harder to hate.','A government of landowners, professors and factory owners takes office. It argues a lot, but it can pass laws.']]},
    {id:'home',role:'russia',year:1916,when:G=>G.serbia!=='real',q:'Poles and Finns ask to run their own affairs. Your answer?',
      scene:'Both peoples had their own laws once, and your officials have been cutting them back. The generals see the two lands as the shield in front of Petersburg.',
      o:[['real','Keep ruling them from Petersburg','Give way here, and Ukrainians, Georgians and the Baltic peoples will ask next. An empire needs one law.','Russian stays the language of offices and schools. Secret societies grow in Warsaw and Helsinki.'],
        ['home','Give them their own governments','Loyal neighbours guard a border better than resentful subjects. You keep the army and foreign affairs.','Parliaments open in Warsaw and Helsinki under your crown. Kyiv and Tbilisi start asking for the same.']]},
    {id:'command',role:'russia',year:1915,when:G=>G.serbia==='real',q:'The army has been driven far back. What do you change?',
      scene:'It is August. Poland is lost and soldiers have gone into battle without rifles. Your older cousin, Grand Duke Nicholas, commands the army and is well liked. In the Duma, most parties have joined to ask for a government the country trusts.',
      o:[['real','Take command of the army yourself','A tsar belongs with his soldiers in the worst hour. It will show that Russia is not giving up.','You move to headquarters, far from the capital. From now on every defeat has your name on it.'],
        ['duke','Leave the Grand Duke in charge and stay in the capital','He knows the army and the men trust him. Your place is where the food, trains and money are managed.','The army steadies on a shorter line. In the capital you keep the same ministers, and the bread queues get longer.'],
        ['duma','Accept a government the Duma trusts','The factory owners and town councils can fix the supplies if you let them. Share the work, and you share the blame.','New ministers take over supplies. More shells and boots reach the front, and you lose the power to dismiss the government alone.']]},
    {id:'stay',role:'russia',year:1917,when:G=>G.serbia==='real',q:'Spring 1917. What do you do about the war?',
      scene:'Bread riots have swept the capital and new men have taken over the government. You speak for them now. The soldiers are exhausted, and many ask why they should die. France and Britain have lent you huge sums and beg you to keep fighting.',
      o:[['real','Stay in, and attack in the summer','A victory would pull the army together and give the new Russia a seat at the peace table.','The attack gains ground for a few days. Then whole units refuse to go on, and the army starts to melt away.'],
        ['defend','Stay in, but only hold the line','You keep your word to your allies without asking tired men to charge. The Americans have just joined and may finish the job.','The front stays quiet. Many soldiers still go home, but enough remain in the trenches to keep the Germans busy.'],
        ['leave','Ask Germany for a separate peace','The country wants bread and quiet more than Constantinople. A free Russia cannot grow up in a war.','Germany keeps Poland and the lands to the west of Riga. Your allies call it betrayal and stop their loans.']]},
    {id:'land',role:'russia',year:1917,when:G=>G.serbia==='real',q:'Peasants are taking the landlords’ fields. What is your policy?',
      scene:'Four out of five Russians live in villages. They want the big estates shared out now. An elected assembly is supposed to decide such things, but it does not exist yet. In the cities Lenin’s Bolsheviks promise peace, land and bread.',
      o:[['real','Wait for the elected assembly','Only an elected body has the right to settle this. If land is handed out today, soldiers will desert to get their share.','The vote is put off until November. The villages stop waiting and help themselves.'],
        ['now','Share out the land now and vote this summer','Give people what they want by law, and nobody needs to take it by force. A quick vote gives you a real mandate.','Local committees begin dividing the estates. Much of it is muddled, but the vote is held in August and the peasants’ party wins.']]},
    {id:'brest',role:'russia',year:1918,when:G=>G.serbia==='real'&&red(G),q:'Germany has named its price for peace. What do you do?',
      scene:'Power has changed hands. Lenin’s Bolsheviks seized the capital in November, and you speak for them now. It is January. The Germans want Poland, Lithuania and part of Latvia. You have hardly any army left, but you expect workers in Berlin to rise up soon.',
      o:[['real','Declare the war over, but sign nothing','You do not bow to an emperor, and you do not fight either. The German workers will see who wants peace.','The Germans march on almost unopposed. Two weeks later you sign a far harsher peace and lose Ukraine and the whole Baltic coast.'],
        ['sign','Sign at once','You have no army left to bargain with. What you need most is time to hold on to power at home.','The treaty is signed in January. Russia gives up what the Germans already hold, and keeps Estonia and most of Latvia for now.'],
        ['fight','Call a people’s war against the invaders','A revolution that signs away millions of people is finished. Partisans can wear down an army far from home.','Volunteers with rifles meet trained divisions. The Germans enter Petrograd, and your government scatters.']]},
    // United States
    {id:'lusitania',role:'usa',year:1915,q:'A submarine has sunk the liner Lusitania. How do you respond?',
      scene:'It is May. Nearly 1,200 people have drowned off Ireland, 128 of them Americans. Germany says the British ship was carrying ammunition, and that it had printed a warning in the newspapers.',
      o:[['real','Protest, and demand that Germany stops','Strong words cost no lives. Germany does not want you as an enemy and has good reason to listen.','After months of sharp notes Germany holds its submarines back. Your secretary of state resigns because he finds the notes too harsh.'],
        ['war','Ask Congress for war','If Americans can be killed at sea and nothing happens, no treaty protects anyone. The war would be shorter with you in it.','Congress agrees after a bitter debate. Your army is tiny, so it will be a long time before it counts.'],
        ['ban','Keep Americans off the ships of nations at war','People who sail into a war zone put the whole country at risk. Staying neutral means staying away.','Americans switch to neutral ships. Newspapers in the east call it cowardly, and the Midwest is relieved.']]},
    {id:'money',role:'usa',year:1916,when:G=>G.lusitania!=='war',q:'Britain and France are living on American loans. Do you use that?',
      scene:'You have just won a second term with the slogan “He kept us out of war”. It is December. Your central bankers have warned investors about lending more to countries at war. Both sides say they want peace, and neither says on what terms.',
      o:[['real','Ask both sides for their terms, and leave the loans alone','An honest broker does not twist arms. The loans also pay for American wheat, steel and wages.','Both sides reply politely and give away little. The Allies ask for things Germany could never accept.'],
        ['press','No more loans until they all sit down to talk','You will never have more power over them than now. A peace without winners is the only kind that lasts.','The pound shakes, and the Allies are furious. Germany, seeing the money dry up, agrees to talk about Belgium. Guns fall silent in the spring.']]},
    {id:'join',role:'usa',year:1917,when:G=>G.lusitania!=='war'&&G.money==='real',q:'Germany is sinking ships without warning. Do you go to war?',
      scene:'American ships are going down. The British have also handed you a secret German telegram, which offers Mexico an alliance and the return of Texas if you join the war. In Russia the Tsar has just fallen.',
      o:[['real','Ask Congress to declare war','You have tried everything else. With soldiers in the field, you will have a say in the peace that follows.','Congress votes yes by a wide margin in April. Two million Americans reach France before the end.'],
        ['armed','Put guns on merchant ships and stay out','You can protect trade without sending boys to the trenches. The people voted for you because you kept them out of it.','Sailors and submarines trade shots all year. No American army crosses the ocean, and the Allies fight on with what they have.']]},
    {id:'terms',role:'usa',year:1918,when:G=>G.lusitania==='war'||(G.money==='real'&&G.join==='real'),q:'Germany asks for a ceasefire. Do you grant it?',
      scene:'The German army is falling back, but it is still outside its own borders. Berlin says it accepts your Fourteen Points: fair borders, free seas and a league of nations. General Pershing wants to fight on until Germany surrenders completely.',
      o:[['real','Grant it, on strict conditions','Thousands of men are dying every day. You can have your aims now without another winter in the trenches.','The guns stop. German troops march home in good order, and many people there do not believe they were beaten.'],
        ['march','Fight on until Germany surrenders','Your armies are winning every week and growing every month. End it properly, once.','The armies cross the Rhine into Germany. The fighting costs well over a hundred thousand more lives before Berlin gives up.']]},
    {id:'league',role:'usa',year:1920,when:G=>G.lusitania==='war'||G.join==='real',q:'The Senate will not take the League of Nations as it stands. What do you do?',
      scene:'The peace has been signed, and it creates a League whose members promise to protect each other. Many senators fear it could drag you into wars without a vote in Congress. They would accept it with a list of conditions.',
      o:[['real','Refuse any change to the treaty','If you add conditions, every other country will too, and the promise becomes worthless. The people may still come round.','You tell your own party to vote against the conditions. The treaty fails, and America never joins.'],
        ['accept','Accept the conditions and join','A League with America and a few exceptions is worth more than one without America. The details can be mended later.','The Senate says yes. America takes its seat in Geneva, though Congress keeps the last word on sending troops.'],
        ['guard','Drop the League, but promise to defend France','France fears another invasion above all. One clear promise may do more than a hundred vague ones.','The League vote fails, but the pact with France passes narrowly. Britain signs the same promise.']]}],

  build(k){
    const{y,G,is,now,give,lean,copy}=k,w=world(G),done=y>=w.from,T=Math.max(y,1920);
    const rus=is(1914,RE),ah=is(1914,AH),ott=is(1914,OT),ger=is(1914,GE),gerEu=p=>ger(p)&&p.y>45,cols=p=>is(1914,'German Africa')(p)||(ger(p)&&p.y<=45);
    const europe=box(-6,42,34,62),fr=p=>is(1914,FR)(p)&&box(-5.5,10,41,52)(p),bel=is(1914,'Kingdom of Belgium'),lux=is(1914,'Luxembourg'),west=p=>fr(p)||bel(p)||lux(p);
    const serb=is(1914,'Kingdom of Serbia','Kingdom of Montenegro'),alb=is(1914,'Albania'),rom=is(1914,'Kingdom of Romania'),bul=is(1914,'Kingdom of Bulgaria'),gre=is(1914,'Kingdom of Greece'),ital=p=>is(1914,'Kingdom of Italy')(p)&&europe(p);
    const persia=p=>is(1914,'Qajar Dynasty')(p)&&y<1920&&now(RE,RR)(p),sinai=p=>is(1914,BR)(p)&&box(32,35.5,27,32)(p)&&y<1917;
    const congress=p=>rus(p)&&is(1920,PL)(p)&&p.x<23.9,briey=p=>fr(p)&&p.x>5.7&&p.x<6.5&&p.y>49.1,turk=is(1925,'Republic of Turkey');
    const anyUS=p=>europe(p)&&now(US)(p);
    // borders of 1914 again
    const before=c=>copy(1914,p=>rus(p)||ah(p)||gerEu(p)||(c&&(cols(p)||ott(p)||sinai(p)))||west(p)||serb(p)||alb(p)||rom(p)||bul(p)||gre(p)||ital(p)||persia(p));
    // slivers of coast and lake that only the real later states held
    const late=p=>!rus(p)&&(now(RR,'Russian State','Union of Soviet Socialist Republics')(p)||europe(p)&&now(WR,'Kingdom of Yugoslavia','Free City of Danzig','Republic of Finland','Republics of the Soviet Union','Union of Soviet Socialist Republics','Georgia','Republic of Lithuania','Republic of Latvia','Estonia')(p));
    const soviet=now('Republics of the Soviet Union','Union of Soviet Socialist Republics');
    const ottBack=()=>{if(y>1917)copy(1917,ott);copy(1914,p=>ott(p)&&now(RE,RR)(p))};

    if(w.k==='peace'){
      if(y===1914)return;before(true);copy(1914,late);
      if(G.cheque==='belgrade'||G.serbia==='hold')lean(AH,now('Kingdom of Serbia'));
      if(G.home==='home'&&y>=1916){give('Republic of Finland',p=>rus(p)&&is(1920,'Republic of Finland')(p));give(PL,congress);lean(RE,p=>europe(p)&&now('Republic of Finland',PL)(p)||(rus(p)&&now('Republic of Finland')(p)))}
      return}

    // ---- who stands where while the war lasts ----
    const n=neutral(G,y);
    const deep=p=>fr(p)&&p.x>1.3&&p.y>49.35&&p.x<5.7;
    if(y>1914&&y<1920){
      if(n){ // Britain neutral: nobody takes Germany's colonies or marches on Baghdad, and Italy, Romania and Greece stay out
        copy(1914,p=>cols(p)||sinai(p)||ital(p)||rom(p)||gre(p)||(bul(p)&&now(FR,BR,'Kingdom of Greece','Kingdom of Serbia','Kingdom of Italy')(p))||(ott(p)&&!now(RE,RR)(p)));
        give(AH,p=>(ah(p)&&now('Kingdom of Italy','Kingdom of Romania')(p))||((serb(p)||alb(p))&&now(FR,'Kingdom of Italy',BR,'Kingdom of Serbia')(p)&&y>1915))}
      if(G.plan!=='real'){
        copy(1914,west);give(GE,p=>gerEu(p)&&!now(GE)(p));
        if(G.plan==='east'){
          if(y===1915)copy(1916,p=>(rus(p)||ah(p))&&p.y>47.5);
          if(y<1918)give(AH,p=>ah(p)&&now(RE,RR,'Kingdom of Romania')(p));
          if(y===1916||y===1917){give(GE,p=>rus(p)&&p.x<28.2&&p.y>51.3&&p.y<59);give(AH,p=>rus(p)&&p.x<28&&p.y>48.3&&p.y<=51.3)}}
        if(y===1918&&G.spring==='real')give(GE,p=>fr(p)&&p.x>4.9&&p.y>47.7)}
      if(G.enter==='out'&&G.late!=='mediate'||G.enter==='sea'){give(GE,p=>deep(p)||(bel(p)&&!now(GE)(p)));if(n)give(FR,p=>europe(p)&&p.x<8&&p.y<52&&p.x>1&&now(BR,US)(p)&&fr(p))}
      if(G.uboat!=='real'&&y===1918&&G.spring==='real')give(GE,deep);
      if((G.uboat!=='real'||G.join!=='real')&&y===1918)copy(1917,anyUS);
      if(G.front==='alex'){
        if(y===1915)give(BR,p=>ott(p)&&box(35,37.3,36,37.6)(p));
        if(y===1916)give(BR,p=>ott(p)&&(box(35,37.6,36,37.6)(p)||(is(1920,FR)(p)&&!turk(p))||(is(1918,BR)(p)&&p.y>29.9)));
        if(y>=1917){copy(1918,p=>ott(p)&&!turk(p));give(BR,p=>ott(p)&&!turk(p)&&p.y>33&&is(1920,FR,BR)(p));give(OT,turk)}}}

    // ---- settlements ----
    if(done&&w.k==='early'){before(true);copy(1914,late);give(RE,p=>rus(p)&&!now(RE)(p));give(PL,congress);lean(GE,now(PL));give(GE,p=>lux(p)||briey(p));lean(GE,now('Kingdom of Belgium'));lean(AH,now('Kingdom of Serbia','Kingdom of Montenegro'))}
    else if(done&&w.k==='draw'){before(false);if(n)copy(1914,p=>cols(p)||ott(p)||sinai(p));else ottBack();copy(1914,late);give(RR,rus);give(PL,congress)}
    else if(done&&(w.k==='east'||w.k==='win'||w.k==='lite')){
      copy(1914,west);
      if(y>=1920){
        copy(1914,p=>ah(p)||gerEu(p)||serb(p)||alb(p)||rom(p)||gre(p)||ital(p));copy(1918,p=>is(1918,'Kingdom of Bulgaria')(p)&&!rom(p)||(bul(p)&&is(1918,'Kingdom of Bulgaria')(p)));
        give(OT,turk);if(n)copy(1914,p=>cols(p)||ott(p));
        copy(1914,p=>europe(p)&&!rus(p)&&now(WR,'Kingdom of Yugoslavia','Free City of Danzig')(p));
        const ukr=p=>rus(p)&&is(1918,GE,AH)(p)&&is(1920,'Republics of the Soviet Union')(p)&&p.y<52.2&&p.x>24;
        const near=w.k==='lite'?[PL,'Republic of Lithuania']:[PL,'Republic of Lithuania','Republic of Latvia','Estonia','Republic of Finland',"Ukrainian People's Republic"];
        if(w.k!=='lite')give("Ukrainian People's Republic",ukr);
        lean(GE,p=>rus(p)&&now(...near)(p));lean(AH,p=>now('Kingdom of Serbia','Kingdom of Montenegro','Albania','Kingdom of Romania')(p)&&europe(p));
        if(w.k==='win'){give(GE,p=>lux(p)||briey(p));if(G.plan==='real')lean(GE,now('Kingdom of Belgium'))}
        if(G.uboat==='real'&&G.plan==='real'&&G.spring==='offer')copy(1920,p=>gerEu(p)&&is(1920,FR)(p))}}
    else if(w.k==='allied'){
      const R=G.command==='duma'?RE:RR,free=newRussia(G);
      if(y===1917&&G.command==='duma')give(RE,now(RR));
      if(y===1918){
        if(G.lusitania==='war')copy(1914,west);
        if(free&&G.brest!=='fight'){
          copy(1917,p=>rus(p)||(ah(p)&&p.x>21)||(G.stay!=='leave'&&(rom(p)||ott(p)&&is(1917,RR)(p))));
          if(G.stay==='leave')copy(1914,p=>ott(p)&&now(RR,RE)(p));
          give(R,now(RR,'Russian State','Republic of Finland','Georgia'))}
        if(G.brest==='sign')give(RR,p=>rus(p)&&is(1917,RR)(p)&&now(GE)(p)&&p.y>52.2);
        if(G.brest==='fight')give(GE,p=>rus(p)&&now(RR,'Polish Armed Forces')(p)&&p.x<33.5&&p.y>51)}
      if(y>=1920){
        if(free&&G.brest!=='fight'){
          give(R,p=>rus(p)&&!congress(p)&&!(is(1920,'Republic of Finland')(p))&&!(G.stay==='leave'&&is(1920,'Republic of Lithuania','Republic of Latvia')(p)));
          give(R,p=>soviet(p)||now('Georgia','Estonia')(p)||(G.stay!=='leave'&&now('Republic of Latvia')(p)));
          give('Republic of Finland',p=>rus(p)&&is(1920,'Republic of Finland')(p));lean(R,now('Republic of Finland'));
          const held=p=>ott(p)&&is(1917,RR)(p);
          if(G.stay==='real'){if(R===RE)give(RE,p=>held(p)||(ott(p)&&box(26,29.6,40.55,42.2)(p)));else{give('Armenia',held);lean(RR,held)}}
          else if(G.stay==='defend')give(y===1920?OT:'Republic of Turkey',held)}
        if(G.brest==='fight'){if(y>1920)copy(1920,p=>rus(p)&&is(1920,'Georgia')(p));give(RR,now('Republics of the Soviet Union','Union of Soviet Socialist Republics'))}
        if(G.brest==='sign')give(y===1920?'Republics of the Soviet Union':'Union of Soviet Socialist Republics',p=>rus(p)&&now('Estonia','Republic of Latvia')(p));
        if(G.front==='alex')give(OT,turk);
        const arab=p=>ott(p)&&!turk(p),syr=p=>arab(p)&&is(1920,FR)(p),north=p=>arab(p)&&is(1920,BR)(p);
        if(G.arab==='king'){give(HJ,p=>arab(p)&&(syr(p)||north(p)||is(1920,HJ)(p)||is(1935,'Kingdom of Iraq')(p)||(p.y>29&&box(34,49,29,38)(p))));if(y>=1925)give(HJ,is(1935,'Kingdom of Iraq'));lean(BR,now(HJ))}
        if(G.arab==='syria'){give(HJ,p=>syr(p)||(arab(p)&&is(1920,HJ)(p)));lean(BR,now(HJ))}
        const de=p=>gerEu(p)&&now(WR)(p),rhine=p=>de(p)&&p.x<8.6&&p.y<52;
        if(G.spring==='dig')lean(FR,rhine);
        if(G.terms==='march'&&y<1935){if(y===1920){lean(BR,p=>de(p)&&p.y>=51.6);lean(US,p=>de(p)&&p.y<51.6)}lean(FR,rhine)}}}

    if(G.league==='accept'&&y>=1920)lean(US,p=>europe(p)&&now(FR,'Kingdom of Belgium','Czechoslovakia',PL)(p));
    if(G.league==='guard'&&y>=1920)lean(US,p=>europe(p)&&now(FR)(p));
    if(G.ireland==='mercy'&&y>=1925)copy(1920,p=>is(1925,'Irish Free State')(p))},

  end(G,role){
    const w=world(G),real=Object.values(G).every(v=>v==='real'),f=(b,i,p)=>[['Borders',b],['Influence',i],['People',p]];
    if(real)return['What really happened','','The Allies win in November 1918. Four empires fall, new countries appear across eastern Europe, and the peace leaves Germany bitter and America at a distance. Twenty years later Europe is at war again.',f('Germany loses Alsace-Lorraine, a corridor to Poland and all its colonies. Austria-Hungary is broken up.','Britain and France run most of the old Ottoman lands. The League of Nations starts without the United States.','More than nine million soldiers are dead, and millions of civilians with them.')];
    const ire=G.ireland==='mercy'?' Ireland has its own parliament and stays inside the British Empire, so there is no war of independence, though the north and south still argue.':'';
    if(role==='germany'){
      if(w.k==='peace'){
        const calm=(G.navy==='deal')+(G.reform==='share'),bel=G.cheque==='belgrade';
        return[calm===2?'The strongest country in a quiet Europe':calm?'Peace, with loose ends':'An armed peace',calm===2?'Possible':'Quite plausible',(bel?'The crisis of 1914 ends in Belgrade and never spreads.':'The crisis of 1914 is forgotten within a year or two.')+(G.navy==='deal'?' With the race at sea settled, Britain drifts away from your rivals.':' The race at sea goes on, and so does the fear.')+(G.reform==='share'?' At home, elected ministers now set the course.':' At home, the Kaiser and his generals still decide, so the next crisis depends on a few men.'),
          f('Germany keeps the borders of 1914, with its colonies and Alsace-Lorraine. The old empires in Vienna, Petersburg and Constantinople survive too, all of them shaky.',bel?'Serbia is independent in name, but Austrian officials watch over it, and Russia has not forgiven that.':'No side has gained anything, and Germany’s industry does the talking.','Millions of young men grow old. People in the colonies, and Poles, Czechs and others in the empires, still have no say.')]}
      if(w.k==='draw')return['Peace without winners',G.plan==='real'?'Long shot':'Possible','Your clear offer gave Wilson something to work with. Everyone goes home close to where they started, and each government has to explain what the dead were for.'+(G.plan==='real'?'':' With Belgium untouched and Britain neutral, there was less to undo.'),
        f('The borders of 1914 return in the west. Poland is free again, carved from Russian land.'+(G.plan==='real'?' Most German colonies stay with those who took them.':' Germany keeps its colonies.'),'Germany is still the strongest power on the continent, but it has promised not to rule over its neighbours.','The two bloodiest years in the east and the last battles in France never happen. In Russia the Tsar still falls that spring.')];
      if(w.k==='win')return['Master of the continent',G.plan==='real'?'Long shot':'Possible',G.plan==='real'?'Without American soldiers, the Allies cannot fill the gaps your attack tears open. With shells falling on Paris, France asks for terms, and Britain settles because it cannot land alone.':'France had only Russia beside it. When Russia fell, the attack in Lorraine was more than the tired French army could stop.',
        f('Germany takes Luxembourg and the iron mines of Lorraine. Austria-Hungary and the Ottoman Empire survive, for now.',(G.plan==='real'?'Belgium must follow German orders. ':'Belgium was never touched and stays free. ')+'Poland, Ukraine, Finland and the Baltic states have German advisers and garrisons.','For the people of eastern Europe this means forced deliveries of grain and foreign soldiers in the streets. The generals who won now run Germany as well.')];
      if(w.k==='lite')return['Too tired to go on','Possible','No Americans come, but nobody can win either. In 1919 hunger and mutinies on both sides force a peace, and Germany has to give up most of what it holds.',
        f('The west goes back to the borders of 1914. Ukraine falls to the Soviets, and the northern Baltic states find their own way.','Only Poland and Lithuania stay under German influence. Austria-Hungary survives, badly shaken.','An extra year of war and blockade costs hundreds of thousands of lives, many of them children in German cities.')];
      if(w.k==='east'){const am=G.uboat==='real'&&G.plan==='real';return['Out of the west, in charge of the east',am?'Long shot':'Possible',G.plan!=='real'?'France cannot win alone and you cannot be starved, so the war in the west ends where it began. The real prize is in the east.':am?'The Allies hold better cards with America beside them, but another year of war frightens them. They take back the west, with Alsace-Lorraine, and leave the east to you.':'Britain and France are worn out and no Americans are coming. They get Belgium and northern France back and look away from the east.',
        f((am?'France recovers Alsace-Lorraine. ':'The western borders of 1914 return. ')+'Austria-Hungary survives, and Soviet Russia is pushed far to the east.','Poland, Ukraine, Finland and the Baltic states depend on Germany. Serbia and Romania depend on Vienna.','The peoples of the east are free from Russia but pay Germany in grain and labour. Revolts are likely.')]}
      return G.spring==='dig'?['Beaten on German soil','Quite plausible','You hold out for another winter. By 1919 the Americans have millions of men and thousands of tanks, and the war crosses the Rhine. This time nobody can claim the army was never beaten.',
        f('Much the same as the real treaty: Alsace-Lorraine, the Polish corridor and the colonies are lost.','French troops stay on the Rhine, and France keeps a grip on that region for years.','The extra year costs hundreds of thousands of lives, and German towns are fought over for the first time.')]
        :['The same end, without an offer','Quite plausible','Sending no peace note saves you a refusal, but it changes little. The submarines bring America in, the last attack fails, and the war ends as it did.',f('The same as in reality.','The same as in reality.','The hunger of the last winter is the same, and people blame you a little more for never trying to talk.')]}
    if(role==='britain'){
      const out=G.enter==='out',sea=G.enter==='sea';
      if(w.k==='early')return['The peace of London','Possible','Because you stayed out, both sides could talk through you. Germany comes out ahead, but France is still a great power and your army never fought.'+ire,
        f('Germany takes Luxembourg and the iron mines of Lorraine. Poland becomes a state, cut from Russian land. The Ottoman and Austrian empires survive.','Belgium is free on paper but follows Berlin. Austria-Hungary controls Serbia. You are left with a strong neighbour across the Channel.','The war lasts a year and a half instead of more than four. Belgians pay part of the price for your peace.')];
      if(w.k==='win')return['Alone across the Channel','Possible','Your money kept France alive for two years, but it could not replace lost soldiers. After Russia falls, France asks for terms. Germany now leads the continent, and you did not lose a man.'+ire,
        f('Germany takes Luxembourg and the iron mines of Lorraine and keeps its colonies. The Ottoman and Austrian empires survive.','German influence runs from Belgium to Ukraine. Britain keeps its empire and its navy and builds more ships than ever.','Your young men live. Belgians, Poles and Ukrainians live under German orders, and many in France say you watched them fall.')];
      if(w.k==='draw')return['Back to 1914','Long shot','Without your money France cannot go on, so it comes to the table with you. The peace is a draw. Some call it wisdom, others call it a betrayal of the dead.'+ire,
        f('Belgium and northern France are free. Germany keeps Alsace-Lorraine but not its colonies. Poland is independent, and the Ottomans get most of their land back.','Nobody dominates. America, which made the peace possible, has the loudest voice in the room.','Two years of slaughter are avoided, from Passchendaele to the last battles of 1918. The Tsar still loses his throne.')];
      if(w.k==='east')return['Belgium saved, the east sold','Long shot','You have what you went to war for: a free Belgium and a safe Channel. Russia, your ally, paid for it, and nobody will quickly trust a British promise again.'+ire,
        f('The west returns to the borders of 1914. Austria-Hungary survives. You still hold the Arab lands you took from the Ottomans, shared with France.','Germany controls a belt of weak states from Finland to Ukraine, and with it a great deal of grain and coal.','British and French families get their men back early. Millions of people in the east are handed from one empire to another.')];
      const how=out?'You came in a year late, and it showed. The front in France was deeper and the bill was larger, but the blockade, the Americans and new tanks still broke Germany in the end.':sea?'The blockade hurt Germany, but France carried the war on land and lost far more of its soil and men. American troops tipped the balance at last.':G.front==='alex'?'With their railway cut, the Ottomans asked for peace in 1917. Germany lost an ally, and the war in Europe still had to be won in France.':G.front==='west'?'Staying out of Gallipoli spared its beaches, but the men died in Flanders instead. The end of the war came at about the same time.':'The war itself ends as it really did.';
      const ar=G.arab==='king'?' After it, one Arab kingdom reaches from Mecca to Mosul.':G.arab==='syria'?' After it, Faisal rules in Damascus instead of a French general.':'';
      const changed=out||sea||G.front!=='real';
      return[G.arab==='king'?'A promise kept':G.arab==='syria'?'A king in Damascus':out||sea?'A slower, costlier victory':G.front==='alex'?'The Ottomans leave early':G.ireland==='mercy'?'A quieter Ireland':'Different battles, same war',G.arab==='king'||out?'Possible':G.arab==='syria'||G.front==='alex'||sea?'Possible':'Quite plausible',how+ar+ire,
        f((G.front==='alex'?'Germany’s losses are the same. The Ottoman Empire keeps all of Turkey in one piece and never fights the Greeks.':'In Europe the borders are those of the real peace treaties.')+(G.ireland==='mercy'?' All of Ireland stays within the empire.':''),
          G.arab==='king'?'The Arab king rules in his own name, but British advisers and oil companies stand behind him.':G.arab==='syria'?'France is shut out of Syria. Britain runs Iraq and Palestine and pays Faisal’s bills.':'France holds Syria and Lebanon, and Britain holds Iraq and Palestine.',
          G.arab==='king'?'Arabs escape foreign rule, but Kurds, Shia Muslims, Christians and Jews now argue over their place under one king. The promise to Zionists in Palestine is still unsettled.':out||sea?'Britain buries fewer men, France many more. The two countries do not see the war the same way afterwards.':changed?'The dead are counted in different places, but there are about as many of them.':'About nine million soldiers still die in the war.')]}
    if(role==='russia'){
      if(w.k==='peace'){const good=(G.rule==='share')+(G.home==='home'),hold=G.serbia==='hold';
        return[good===2?'A crown that learned to share':good?'Half a reform':'The lid stays on',good===2?'Long shot':'Possible',(hold?'You gave way in 1914, and Russia was spared a war it could not afford.':'You drew a line without crossing Germany’s, and the war did not come.')+(G.rule==='share'?' With an elected parliament behind the ministers, anger has somewhere to go.':' But strikes and secret police are back, and many people see no peaceful way to change anything.'),
          f('The Russian Empire stands, from Warsaw to the Pacific, and so do its rivals.'+(G.home==='home'?' Poland and Finland are marked as their own countries under your crown.':''),hold?'Serbia now looks to Vienna. Russia’s name in the Balkans has suffered.':'Serbia is still free and still your friend.',G.rule==='share'?'There is no civil war and no Bolshevik state. Peasants still need land, and that fight has only begun.':'There is no world war to bring you down. A revolution is still possible, and it could be a hard one.')]}
      const R=G.command==='duma',duke=G.command==='duke'?' The Grand Duke kept the army in better order, but the queues in the capital decided the fate of the throne.':'';
      if(red(G)){
        if(G.brest==='sign')return['A cheaper peace','Quite plausible','By signing early you keep land you would have lost in March. Germany collapses that autumn, the treaty is torn up, and the Red Army stays in the Baltic.'+duke,
          f('Estonia and Latvia end up inside the Soviet Union instead of being independent. Poland, Lithuania and Finland still leave.','Soviet Russia has a wider window on the Baltic Sea, and its neighbours feel it.','Civil war still follows, with famine and terror. Estonians and Latvians now live under it as well.')];
        if(G.brest==='fight')return['The revolution breaks','Possible','The Germans take Petrograd and your government falls apart. When Germany itself collapses in November, other Russian parties pick up the pieces.'+duke,
          f('Russia loses Finland, Poland and the Baltic lands, and Georgia stays independent. There is no Soviet Union.','A weak republic depends on loans from Britain, France and America.','The civil war is shorter but still cruel. What replaces it could be a democracy or another strongman.')];
        return['The same storm','Quite plausible','Leaving the army to the Grand Duke helped at the front. It did nothing about bread, ministers or trust, and the revolution came all the same.',f('The same as in reality.','The same as in reality. The Bolsheviks win the civil war.','Millions die in the civil war, and of hunger and disease, in the years that follow.')]}
      const lead=R?'Because you shared power in 1915, the crown survives as a symbol while elected ministers govern.':'The republic holds on, and the Bolsheviks remain one loud party among several.';
      if(G.stay==='leave')return[R?'Peace first, crown intact':'The republic that chose bread','Possible',lead+' Leaving the war cost land and friends, but it took away Lenin’s best argument. The Allies still beat Germany with American help, a little later than they might have.'+duke,
        f('Poland, Lithuania and Latvia are gone. Russia keeps Ukraine, Belarus and Estonia.','Finland runs itself but looks to Russia. The Allies do not invite you to the peace conference.',(G.land==='now'?'The peasants have their land and something to defend.':'The peasants are still taking land by force, and the government mostly looks away.')+' A civil war on the real scale is avoided.')];
      const win=G.stay==='real';
      return[R?(win?'The Tsar’s parliament wins the war':'The line held, the crown kept'):win?'The republic at the winners’ table':'The republic holds the line',R&&win?'Long shot':'Possible',lead+(win?' The summer attack failed, but the state did not, and Russia is still in the war when Germany gives up.':' The quiet front keeps German divisions busy until the Allies win in the west.')+duke,
        f('Poland is independent. Russia keeps the Baltic lands, Ukraine and the Caucasus'+(win?R?', and gets what its allies had promised it: Constantinople and eastern Anatolia.':'. The new republic wants no conquests, so eastern Anatolia becomes an Armenian state.':'. It hands back the Ottoman land it had taken.'),'Russia is a great power and sits among the victors.'+(win&&!R?' Armenia lives under its protection.':''),
          (G.land==='now'?'The land goes to the villages by law. ':'The land question is still burning, and the government is weak. ')+(win&&R?'Turks and others in Constantinople are now under foreign rule, and more wars over it are likely.':'There is no Soviet Union, no Stalin and no forced collective farms.'))]}
    // United States
    const gu=G.league==='accept'?' America joins the League and has to keep turning up.':G.league==='guard'?' America has promised to defend France, and Berlin knows it.':'';
    const pr=G.league==='accept'?'The stripes show the countries whose borders America has now promised to help protect. How far Congress would really go is unclear.':G.league==='guard'?'France is under American protection, which would make any German government think twice. Eastern Europe has no such promise.':'America goes home and lets Europe look after itself.';
    if(w.k==='draw')return['The banker’s peace','Long shot','Nobody could pay for the next offensive without you, so they talked. It is the peace without victory you hoped for.',
      f('Belgium and northern France are free, and Poland is independent. Germany keeps Alsace-Lorraine and loses its colonies. Austria-Hungary and the Ottoman Empire survive.','No one dominates Europe. Everyone owes money to New York.'+gu,'More than 100,000 Americans who would have died are alive, and so are millions of Europeans. In France many never forgive you.')];
    if(w.k==='east')return['Watching from across the water','Possible','No American army comes, and the tired Allies cannot win alone. In 1919 they trade the east for the west: Germany leaves France and Belgium, and nobody asks what happens in Ukraine.',
      f('The west goes back to the borders of 1914. Austria-Hungary survives, and Germany stays an empire.','Germany stands behind a line of new states from Finland to Ukraine. America has little say in any of it.','American families are spared. For the peoples of the east, German officers replace Russian ones.')];
    const early=G.lusitania==='war',march=G.terms==='march';
    if(early||march||G.league!=='real')return[march?'No doubt about who lost':early?'In the trenches early':G.league==='accept'?'America takes its seat':'A promise to France',march?'Possible':early?'Possible':G.league==='accept'?'Quite plausible':'Possible',
      (early?'It took two years to build an army, but the Allies knew it was coming and held on. The war is won '+(march?'':'in the first half of 1918 ')+'with Russia still in it.':march?'':'The war ends as it did.')+(march?(early?' ':'')+'Allied troops march through Berlin, so no one can claim that Germany was betrayed at home. That takes away one of Hitler’s favourite lies.':'')+gu,
      f('Germany’s losses match the real treaty.'+(early?' Russia is a republic that keeps Ukraine and the Baltic lands, and Armenia is a state.':''),(march?'In 1920 all of Germany is occupied, and the French stay on the Rhine for years. ':'')+pr,march?'Another campaign costs well over a hundred thousand lives. Whether the peace is stronger for it depends on how the occupiers behave.':early?'Far more Americans die than in reality, and far fewer Europeans. With no Soviet state, Russia is spared the worst of its civil war.':'About 116,000 Americans died in the war. Whether these promises prevent the next one depends on whether America keeps them when it is hard.')];
    return['A warning was not enough','Quite plausible','Keeping Americans off British liners cools tempers for a while. When Germany starts sinking American ships as well, you end up in the war all the same.',f('The same as in reality.','The same as in reality. America stays out of the League.','Some travellers are saved. About 116,000 American soldiers and sailors still die.')]}
};
