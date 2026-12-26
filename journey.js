/* Money Smart Journey: quizzes + badges. Badges are saved only in this browser.
   Each stop has a bank of questions in three levels (e = easy, m = medium, t = tricky).
   A quiz draws 10 fresh questions (3 easy, 4 medium, 3 tricky) and gets harder as it goes,
   so a replay is never the same. Question format: [question, options, correct index, why, level].
   New long episodes on the YouTube channel appear here by themselves (see the end of this file). */
(function () {
  var QUIZ = {
    1: { title: 'Stop 1 · The Ice Cream Mission', badge: 'Little Earner', pdf: 'worksheets/arthandvidya_worksheet_ch1.pdf', online: 'worksheet-1.html', qs: [
      ['What did Vidya want to buy in the story?', ['🍦 An ice cream', '🚗 A toy car', '🎈 A balloon'], 0, 'Yes, a yummy ice cream! But she had ₹0.', 'e'],
      ['What did Vidya first try to pay Ajay uncle with?', ['🍃 Leaves', '🐚 Shells', '🍬 Sweets'], 0, 'Leaves! But leaves are free from trees, so they cannot buy ice cream.', 'e'],
      ['Why didn\'t Ajay uncle take Vidya\'s teddy for the ice cream?', ['It was too big', 'He needed milk, not a teddy', 'He was sleepy'], 1, 'A swap only works when both people want what the other has.', 'e'],
      ['Swapping a teddy for an ice cream, with no money, is called…', ['Saving', 'Barter', 'Earning'], 1, 'Barter means swapping one thing for another.', 'e'],
      ['Vidya folded clothes and got ₹10. What did she do?', ['💪 She earned it', '🛍️ She bought it', '🐷 She saved it'], 0, 'When we work, we EARN money!', 'e'],
      ['Vidya kept ₹5 in her piggy bank. That is called…', ['Spending', 'Saving', 'Earning'], 1, 'Saving means keeping money for later.', 'e'],
      ['Which one of these is money?', ['💵 A ₹10 note', '🍃 A leaf', '🧸 A teddy'], 0, 'Notes and coins are money. Leaves and teddies are not.', 'e'],
      ['Where do we keep the money we save at home?', ['🐷 In a gullak (piggy bank)', '🗑️ In the dustbin', '🧊 In the fridge'], 0, 'A gullak keeps our savings safe.', 'e'],
      ['Why can\'t leaves buy an ice cream?', ['Anyone can pick them for free', 'They are too heavy', 'They are green'], 0, 'If anyone can get it for free, it has no value as money.', 'm'],
      ['Vidya had ₹10. The ice cream cost ₹5. How much money was left?', ['₹5', '₹2', '₹10'], 0, '₹10 − ₹5 = ₹5 left over, and she saved it!', 'm'],
      ['Which one of these is EARNING money?', ['Helping Mumma fold clothes for pocket money', 'Finding a leaf in the park', 'Asking a friend for a chocolate'], 0, 'Doing a job or helping out to get money is earning.', 'm'],
      ['A barter (swap) works only when…', ['Both people want what the other one has', 'The shop is very big', 'It is a sunny day'], 0, 'Both sides must want the swap. That is why barter is hard!', 'm'],
      ['Arth gets ₹20 on his birthday and puts it all in his gullak. What is he doing?', ['Saving', 'Spending', 'Earning'], 0, 'Keeping money for later is saving.', 'm'],
      ['Which one is a WANT, not a NEED?', ['🍦 An ice cream', '💧 Drinking water', '👟 School shoes'], 0, 'We can live without ice cream. Water and school shoes are needs.', 'm'],
      ['Vidya wants a ₹5 ice cream but has ₹0. What is the best first step?', ['Earn money by helping at home', 'Take the ice cream without paying', 'Cry until someone buys it'], 0, 'First we earn, then we buy. That is what Vidya did!', 'm'],
      ['If Vidya spends ALL her money today, what happens tomorrow?', ['She has nothing left to save or buy', 'Her money doubles', 'Her piggy bank fills up by itself'], 0, 'Money spent is gone. Saving some keeps us ready for tomorrow.', 'm'],
      ['Which one is NOT a way to get money?', ['Picking leaves from a tree', 'Doing a job', 'Selling something you made'], 0, 'Leaves are free for everyone, so they are not money.', 'm'],
      ['Vidya earns ₹10 every week and saves half of it. How much has she saved after 4 weeks?', ['₹20', '₹40', '₹10'], 0, 'Half of ₹10 is ₹5. ₹5 × 4 weeks = ₹20.', 't'],
      ['The ice cream costs ₹5. Vidya has one ₹2 coin and three ₹1 coins. Can she buy it?', ['Yes, that is exactly ₹5', 'No, she needs a ₹10 note', 'No, coins are not allowed'], 0, '₹2 + ₹1 + ₹1 + ₹1 = ₹5. Exactly right!', 't'],
      ['Why is money easier than barter for Ajay uncle?', ['He can use the money to buy milk from anyone', 'Money is heavy', 'Money grows on trees'], 0, 'With money he does not need to find someone who wants his ice cream AND has milk.', 't'],
      ['Arth has ₹10. A toy costs ₹8 and an ice cream costs ₹5. What can he buy?', ['Only one of them', 'Both of them', 'Neither of them'], 0, '₹8 + ₹5 = ₹13, which is more than ₹10. He must choose one.', 't'],
      ['Vidya saved ₹5 a day for 3 days. Then she spent ₹7. How much is left?', ['₹8', '₹15', '₹2'], 0, '₹5 × 3 = ₹15. ₹15 − ₹7 = ₹8.', 't'],
      ['Which coins make exactly ₹8?', ['₹5 + ₹2 + ₹1', '₹5 + ₹5', '₹2 + ₹2 + ₹2'], 0, '5 + 2 + 1 = 8.', 't'],
      ['Which one is a NEED?', ['📚 School books', '🍫 An extra chocolate', '🚗 A third toy car'], 0, 'We need books to learn. The others are wants.', 't'],
      ['Arth wants a ₹30 toy. He saves ₹5 every week. How many weeks must he save?', ['6 weeks', '3 weeks', '30 weeks'], 0, '₹5 × 6 = ₹30. Patience pays!', 't']
    ]},
    2: { title: 'Stop 2 · The Barter Adventure', badge: 'Money Historian', pdf: 'worksheets/arthandvidya_worksheet_ch2.pdf', online: 'worksheet-2.html', qs: [
      ['Who told Vidya the story of how money was born?', ['Mumma', 'Mitthu', 'Tinku'], 0, 'Mumma told the story of old Sundergaav.', 'e'],
      ['What did Arjun grow on his farm?', ['🌾 Wheat', '🐟 Fish', '🏺 Pots'], 0, 'Golden wheat! But he wanted fish for dinner.', 'e'],
      ['What did Gopal have?', ['🐟 Fish', '🧵 Cloth', '🌾 Wheat'], 0, 'Gopal caught fish from the river.', 'e'],
      ['What did Meena make?', ['🧵 Cloth', '🏺 Pots', '🐟 Fish'], 0, 'Meena wove colourful cloth.', 'e'],
      ['What did Ravi make?', ['🏺 Clay pots', '🌾 Wheat', '🧵 Cloth'], 0, 'Ravi made clay pots.', 'e'],
      ['Swapping one thing for another, with no money, is called…', ['Barter', 'Saving', 'Shopping'], 0, 'That is barter!', 'e'],
      ['Which one of these is money?', ['🪙 A coin', '🌾 A bag of wheat', '🏺 A clay pot'], 0, 'Coins are money. Wheat and pots are things to swap.', 'e'],
      ['Why wouldn\'t Gopal give fish for Arjun\'s wheat?', ['His house was already full of wheat', 'He did not like Arjun', 'His fish were sleeping'], 0, 'Gopal did not need wheat. He wanted cloth!', 'm'],
      ['Who would take Arjun\'s wheat?', ['Ravi', 'Gopal', 'Meena'], 0, 'Ravi wanted wheat, so Arjun swapped it for a pot.', 'm'],
      ['What did Meena want in exchange for her cloth?', ['A clay pot', 'Some fish', 'A coin'], 0, 'Meena needed a pot.', 'm'],
      ['Arjun went wheat → pot → cloth → fish. How many swaps did he make to get one fish?', ['3 swaps', '1 swap', '5 swaps'], 0, 'Three tiring trips for just one fish!', 'm'],
      ['With coins, how many trips would Arjun need to buy the fish?', ['Just 1', '3', '6'], 0, 'He pays Gopal coins in ONE trip. That is why money was invented.', 'm'],
      ['What is the biggest problem with barter?', ['You must find someone who has what you want AND wants what you have', 'Coins are too shiny', 'Shops close too early'], 0, 'Both people must want each other\'s things. That is hard!', 'm'],
      ['Which one of these is a barter?', ['Swapping your stickers for a friend\'s pencil', 'Paying ₹5 for a pencil', 'Keeping coins in a gullak'], 0, 'A swap with no money is barter.', 'm'],
      ['In barter, how do people decide how many pots equal one fish?', ['Both people must agree, and that can be hard', 'Pots and fish are always equal', 'The fish decides'], 0, 'With no money, every swap needs a new agreement.', 'm'],
      ['Which came first in history?', ['Barter, then money', 'Money, then barter', 'Both on the same day'], 0, 'People swapped things long before money was invented.', 'm'],
      ['A cow is worth 20 bags of wheat. You need only 1 bag. Why is barter hard here?', ['You cannot cut a cow into small parts', 'Cows do not like wheat', 'Wheat is free'], 0, 'Some things cannot be divided. Money can be: ₹1, ₹2, ₹5…', 't'],
      ['Gopal\'s fish go bad in two days. Why is that a problem in barter?', ['His "money" spoils before he can swap it', 'Fish are too shiny', 'Fish are very light'], 0, 'Good money must last. Fish do not!', 't'],
      ['Why did people start using money?', ['To make trading quick, easy and fair', 'To make their bags heavier', 'Because barter was free'], 0, 'Money solved the problems of barter.', 't'],
      ['Arjun has wheat. Ravi wants wheat and has a pot. Meena wants a pot. What should Arjun do first?', ['Swap his wheat with Ravi for a pot', 'Give his wheat to Meena', 'Go back home'], 0, 'Ravi wants wheat, so start there. Then take the pot to Meena.', 't'],
      ['Which one is NOT a problem with barter?', ['Coins are easy to carry', 'It is hard to agree on value', 'Some things rot quickly'], 0, 'Easy-to-carry coins are a GOOD thing about money.', 't'],
      ['Which of these today is most like barter?', ['Swapping toys with your cousin', 'Buying chips for ₹10', 'Paying with a phone'], 0, 'A toy-for-toy swap uses no money, just like barter.', 't'],
      ['What is the "double want" problem?', ['You must want their thing, and they must want yours', 'You want two ice creams', 'Two people want the same fish'], 0, 'Barter needs both wants to match at the same time.', 't'],
      ['Meena has cloth but wants a pot. Ravi has a pot but wants wheat. Gopal has fish but wants cloth. Who can Meena help directly?', ['Gopal, because he wants cloth', 'Ravi, because he wants cloth', 'Nobody'], 0, 'Gopal wants cloth, and Meena has cloth!', 't']
    ]},
    3: { title: 'Stop 3 · The Great Money Hunt', badge: 'Time Traveller', pdf: 'worksheets/arthandvidya_worksheet_ch3.pdf', online: 'worksheet-3.html', qs: [
      ['What were Arth and Vidya hunting for in the time machine?', ['The very first money', 'A lost toy', 'Mitthu\'s seeds'], 0, 'They travelled back to find the first money!', 'e'],
      ['Why weren\'t sea shells good money?', ['Anyone could pick them up for free', 'They were too heavy', 'They were too yummy'], 0, 'If anyone can find it free on the beach, it is not good money.', 'e'],
      ['What happened to the salt money?', ['It melted away', 'It turned into gold', 'It flew away'], 0, 'Salt melts in water. Good money must last!', 'e'],
      ['Good money must…', ['Last a long time', 'Melt in the rain', 'Rot quickly'], 0, 'Money that melts or rots is useless.', 'e'],
      ['Which one is the easiest to carry?', ['🪙 Coins', '🐄 A cow', '🌾 A big sack of rice'], 0, 'Coins are small and light.', 'e'],
      ['Which one is NOT a rule of good money?', ['It must be tasty', 'It must last long', 'It must be easy to carry'], 0, 'Money does not need to be tasty!', 'e'],
      ['Gold does not melt. So what was the problem with gold?', ['It was hard to cut into small pieces, and people could fake it', 'It was too soft', 'It was free'], 0, 'Cutting tiny exact pieces is hard, and fake gold fooled people.', 'm'],
      ['Would a chocolate bar make good money?', ['No, it melts and gets eaten', 'Yes, everyone loves it', 'Yes, it is light'], 0, 'Good money must last. Chocolate does not!', 'm'],
      ['If 1 fish costs 1,000 shells, what is the problem?', ['Too many shells to count and carry', 'Shells are too valuable', 'Fish cannot be sold'], 0, 'Imagine counting 1,000 shells for one fish!', 'm'],
      ['Salt was useful because everyone needed it. Why was it still bad money?', ['It melts when it gets wet', 'It was too shiny', 'Nobody wanted salt'], 0, 'Useful is not enough. Money must also last.', 'm'],
      ['Why is fake money a big problem?', ['People get cheated and stop trusting money', 'Fake money is too heavy', 'It makes money taste bad'], 0, 'Money only works when everyone trusts it.', 'm'],
      ['Which would make the BEST money?', ['Small metal coins of the same size', 'Ice cubes', 'Bananas'], 0, 'Metal coins last, are easy to carry and can be counted.', 'm'],
      ['Which of these lasts the longest?', ['A gold coin', 'A fish', 'A pile of salt'], 0, 'Metal lasts for hundreds of years.', 'm'],
      ['The shopkeeper said "shells are not proper money". Why?', ['Anyone can pick them free, so they have little value', 'Shells are too big', 'Shells are too new'], 0, 'Things that are free for everyone cannot be money.', 'm'],
      ['A tomato costs a tiny piece of gold. What is hard about that?', ['Cutting such a tiny exact piece', 'Tomatoes hate gold', 'Gold is too light'], 0, 'Tiny pieces are hard to cut and weigh fairly.', 't'],
      ['Which breaks the rule "good money must last"?', ['🍌 Fruit', '🪙 A metal coin', '🪨 A stone'], 0, 'Fruit rots in a few days.', 't'],
      ['Rice was once used as money. What could go wrong?', ['It gets wet, insects eat it, and it is heavy', 'It becomes gold', 'Nothing at all'], 0, 'Rice breaks two rules: it does not last and it is heavy.', 't'],
      ['After gold pieces, what did people make next?', ['Coins with a stamp', 'Sea shells', 'Barter'], 0, 'Stamped coins solved the cutting and faking problems.', 't'],
      ['Which helps MOST to stop fake money?', ['A special stamp that is hard to copy', 'Bright paint', 'Making it bigger'], 0, 'A special stamp shows the money is real.', 't'],
      ['Why must everyone agree on what money is?', ['So everyone accepts it when they trade', 'So it looks pretty', 'So it is heavier'], 0, 'Money works only when everyone accepts it.', 't'],
      ['Which material breaks the rule "you cannot find it free"?', ['🐚 Sea shells', '🪙 Stamped coins', '💵 Printed notes'], 0, 'Shells lie free on the beach.', 't']
    ]},
    4: { title: 'Stop 4 · Nakabposh\'s Fake Gold', badge: 'Coin Detective', pdf: 'worksheets/arthandvidya_worksheet_ch4.pdf', online: 'worksheet-4.html', qs: [
      ['What did the King put on every real coin?', ['His stamp (mohar)', 'A sticker', 'A flower'], 0, 'The King\'s stamp shows the coin is real.', 'e'],
      ['What is a "mohar" in English?', ['A stamp or seal', 'A sweet', 'A horse'], 0, 'A mohar is a stamp.', 'e'],
      ['Why did the King stamp the coins?', ['So people know they are real and cannot fake them', 'To make them heavy', 'Just for fun'], 0, 'The stamp says: "this coin is real".', 'e'],
      ['Who is the trickster who tries to fool people?', ['Tinku', 'Mitthu', 'Mumma'], 0, 'Tinku is always up to tricks!', 'e'],
      ['How can you tell if a coin is real?', ['Check the King\'s stamp on it', 'See if it is shiny', 'Smell it'], 0, 'Shiny is not enough. Look for the stamp!', 'm'],
      ['Why were the King\'s coins all the same size?', ['So they are easy to count and everyone knows their value', 'So they fit in one pocket', 'Because the King liked circles'], 0, 'Same size, same value: no weighing needed.', 'm'],
      ['Why are stamped coins better than gold pieces?', ['No cutting or weighing is needed', 'They are bigger', 'They melt'], 0, 'Each coin already has the right weight and a stamp.', 'm'],
      ['Someone gives you a coin with no stamp. What should you do?', ['Not accept it and tell a grown-up', 'Keep it secretly', 'Buy sweets with it quickly'], 0, 'No stamp means it may be fake.', 'm'],
      ['Why should only the King make coins?', ['So everyone can trust the money', 'So the King can play with them', 'So coins are rare'], 0, 'Money must come from someone everyone trusts.', 'm'],
      ['Who gets hurt by fake money?', ['Everyone who gets cheated', 'Nobody', 'Only the King'], 0, 'Fake money cheats honest people.', 'm'],
      ['Tinku\'s coins looked shiny but were fake. What is the lesson?', ['Shiny does not mean real, so always check', 'Shiny coins are best', 'Never use coins'], 0, 'Always check the stamp, not the shine.', 't'],
      ['If anyone could make coins at home, what would happen?', ['Too many fakes, and nobody would trust money', 'Everyone would be rich', 'Nothing would change'], 0, 'Money works because it is hard to make.', 't'],
      ['What problem did coins still have?', ['Big amounts were very heavy to carry', 'They melted', 'They rotted'], 0, 'A big sack of coins is heavy! That led to paper notes.', 't'],
      ['Why is a special design (like a lion) used on the stamp?', ['It is hard to copy', 'It looks scary', 'It makes coins lighter'], 0, 'A detailed design is hard for fakers to copy.', 't'],
      ['A trader says, "My coin has no stamp, but it is extra shiny." What is the smart reply?', ['"No stamp, no deal."', '"Shiny is fine!"', '"Give me two!"'], 0, 'Real money has the stamp.', 't'],
      ['Who was the masked man (नकाबपोश) who sold fake gold?', ['Tinku', 'Gopal', 'Mitthu'], 0, 'Tinku again, up to his tricks!', 'e'],
      ['What was the masked man selling?', ['Fake gold', 'Fresh fruit', 'Toys'], 0, 'Shiny fake gold!', 'e'],
      ['Why is it hard to spot fake gold just by looking?', ['Fake gold can shine just like real gold', 'Fake gold is always green', 'Real gold is invisible'], 0, 'Shine can fool you, so we need a better check.', 'm'],
      ['After the fake gold trouble, what did the King make so people could trust money?', ['Coins with his stamp', 'Bigger gold pieces', 'Sea shells'], 0, 'Stamped coins everyone can check.', 'm'],
      ['Why is a stamped coin better than a lump of gold for buying a mango?', ['Its value is already fixed, no weighing needed', 'It is heavier', 'It tastes better'], 0, 'No cutting, no weighing, just pay!', 'm'],
      ['A coin is worth what it says because…', ['The King promises its value, and everyone trusts it', 'It is round', 'It is shiny'], 0, 'Trust gives money its value.', 't'],
      ['What is the BEST way to check if a coin is real?', ['Compare its stamp, size and weight with a real coin', 'See how much it shines', 'Ask the person selling it'], 0, 'Check the facts, not the shine.', 't'],
      ['Someone sells "gold" very cheap. What should you think?', ['It may be fake, so check first', 'What a lucky day', 'Buy all of it'], 0, 'Too cheap is a warning sign.', 't']
    ]},
    5: { title: 'Stop 5 · The King\'s First Paper Note', badge: 'Note Detective', pdf: 'worksheets/arthandvidya_worksheet_ch5.pdf', online: 'worksheet-5.html', qs: [
      ['What happened to Gopal\'s sack of coins?', ['It burst open', 'It flew away', 'It turned into notes'], 0, 'Too many coins, too heavy: the sack burst!', 'e'],
      ['Why was carrying coins hard for big buys?', ['Lots of coins are very heavy', 'Coins are too light', 'Coins melt'], 0, 'Big buys need lots of coins, and they are heavy.', 'e'],
      ['What did the King make so people would not have to carry heavy coins?', ['A paper note', 'A bigger sack', 'A cart'], 0, 'The first paper note!', 'e'],
      ['How many seals does a REAL note have in the story?', ['Two', 'One', 'None'], 0, 'Two seals: one red and one blue.', 'e'],
      ['What colours are the two seals?', ['Red and blue', 'Green and yellow', 'Pink and black'], 0, 'A red seal and a blue seal.', 'e'],
      ['How many seals were on Tinku\'s notes?', ['Only one, a red one', 'Two', 'Three'], 0, 'One seal means fake!', 'm'],
      ['Tinku was selling a "100-coin note for just 2 coins". What should you think?', ['It is too cheap, so check it carefully', 'Buy as many as possible', 'It must be magic'], 0, 'When something is too cheap, look closely first.', 'm'],
      ['Why did Tinku\'s notes have only one seal?', ['He ran away after the first stamp and never saw the second', 'He lost the blue ink', 'The King told him to'], 0, 'He missed the second THAK!', 'm'],
      ['What is the best thing about a paper note?', ['It is light and easy to carry', 'It is heavy', 'It can be eaten'], 0, 'One light note can stand for many heavy coins.', 'm'],
      ['Put the journey of money in order:', ['Barter → gold pieces → stamped coins → paper notes', 'Paper notes → barter → coins', 'Coins → barter → gold'], 0, 'That is the journey Mitthu hopped along!', 'm'],
      ['What was Tinku\'s punishment?', ['Counting all his fake notes one by one', 'Eating all the notes', 'Becoming the King'], 0, 'A thousand notes… he fell asleep counting!', 'm'],
      ['Why did the King add a SECOND seal to notes?', ['To make them much harder to fake', 'Because one seal fell off', 'To make them heavier'], 0, 'Two seals are harder to copy than one.', 't'],
      ['How did Vidya spot the fake note?', ['She counted the seals', 'She smelled the note', 'She weighed it'], 0, 'Real notes always have two seals.', 't'],
      ['A note is just paper. Why does it have value?', ['Because the King promises it, and everyone trusts it', 'Because paper is rare', 'Because it is colourful'], 0, 'A note works because people trust who made it.', 't'],
      ['A deal that seems "too good to be true" usually means…', ['There may be a trick, so check first', 'You are very lucky', 'You should buy fast'], 0, 'Smart buyers check before they pay.', 't'],
      ['Where was the world\'s first paper money made?', ['China', 'The moon', 'Sundergaav'], 0, 'About a thousand years ago in China, because iron coins were too heavy there too.', 't'],
      ['Before paper notes, people carried big sacks of…', ['Coins', 'Leaves', 'Feathers'], 0, 'Heavy sacks of coins!', 'e'],
      ['One paper note can stand for…', ['Many coins', 'One feather', 'Nothing'], 0, 'One light note = many heavy coins.', 'e'],
      ['Which is lighter to carry?', ['One 100-coin note', '100 coins', 'They weigh the same'], 0, 'The note is much lighter!', 'e'],
      ['Why was Meena happy after paper notes came?', ['Her bag became light', 'She got free gold', 'Her basket grew bigger'], 0, 'No more heavy basket of coins!', 'm'],
      ['Why did the King put seals on notes?', ['To show they are real and come from the King', 'To make them pretty', 'To make them heavy'], 0, 'Seals are the King\'s promise.', 'm'],
      ['A note with only one seal is…', ['Fake', 'Extra valuable', 'A new kind of note'], 0, 'Real notes have two seals.', 'm'],
      ['What happens if you buy a "too cheap" fake note?', ['You lose your real coins', 'You become rich', 'Nothing at all'], 0, 'Fakes cheat you out of real money.', 't'],
      ['Why did Tinku\'s trick fail?', ['Vidya checked the seals carefully', 'It rained', 'Tinku fell asleep first'], 0, 'Careful checking beats tricks.', 't']
    ]},
    6: { title: 'Stop 6 · The Treasury Is Empty?!', badge: 'Rumour Buster', pdf: 'worksheets/arthandvidya_worksheet_ch6.pdf', online: 'worksheet-6.html', qs: [
      ['What scary news spread in the kingdom?', ['The treasury (khazana) is empty', 'The King is lost', 'It will rain coins'], 0, 'That was the rumour!', 'e'],
      ['A rumour is…', ['News passed around that may not be true', 'A true fact from the King', 'A kind of sweet'], 0, 'Rumours spread fast, but they are often wrong.', 'e'],
      ['Before you believe scary news, you should…', ['Check where it came from', 'Tell everyone quickly', 'Panic'], 0, 'Always check the source first.', 'e'],
      ['Mitthu is a forgetful parrot. If he repeats something he half-heard, is it reliable?', ['No, it may be wrong', 'Yes, always', 'Only on Sundays'], 0, 'Half-heard news is not a fact.', 'm'],
      ['Why do tricksters spread scary money rumours?', ['To make people panic and sell their things cheap', 'To help everyone', 'To make the King happy'], 0, 'Panic helps tricksters buy cheap.', 'm'],
      ['When people hear scary news and rush to sell their things cheaply, it is called…', ['Panic selling', 'Saving', 'Earning'], 0, 'Panic selling makes people lose money.', 'm'],
      ['What should you do if you hear scary news about money?', ['Stay calm, ask a grown-up and check the facts', 'Sell everything quickly', 'Hide under the bed'], 0, 'Calm minds make smart choices.', 'm'],
      ['Which is the MOST trustworthy source of news?', ['The King\'s official announcement', 'A stranger at the fair', 'Gossip in the market'], 0, 'Trust the official source.', 'm'],
      ['Someone offers half price for your note because "money will be useless tomorrow". What is the smart move?', ['Do not sell, and check the news from the King\'s office', 'Sell it quickly', 'Give it away free'], 0, 'Never sell in panic. Check first.', 't'],
      ['Who gains when people panic-sell?', ['The person who buys their things cheap', 'The people who sell', 'Nobody'], 0, 'The trickster buys cheap and gains.', 't'],
      ['Why are clues better than rumours?', ['Clues are facts you can check', 'Clues are louder', 'Rumours are always true'], 0, 'Detectives trust facts, not gossip.', 't'],
      ['A friend says, "Everyone says it, so it must be true!" Is that right?', ['No, many people can repeat a wrong story', 'Yes, always', 'Only if they shout'], 0, 'Lots of people repeating something does not make it true.', 't'],
      ['What does "verify" mean?', ['To check if something is true', 'To shout loudly', 'To sell quickly'], 0, 'Verify = check it is true.', 'e'],
      ['If you hear a rumour, should you pass it on?', ['No, check it first', 'Yes, tell everyone fast', 'Only to the parrot'], 0, 'Don\'t spread what you haven\'t checked.', 'e'],
      ['A trickster shouts, "Sell your notes now, quick!" Why "quick"?', ['So you have no time to check', 'Because shops close soon', 'Because notes melt'], 0, 'Hurry is a trickster\'s tool.', 'm'],
      ['Where can you check if the treasury is really empty?', ['From the King\'s treasury itself', 'From a stranger', 'From market gossip'], 0, 'Go to the official source.', 'm'],
      ['"Panic" means…', ['Being so scared that you act without thinking', 'Being very happy', 'Saving money'], 0, 'Panic makes people make bad choices.', 'm'],
      ['Arth hears scary money news. What is the smartest first step?', ['Tell Mumma and check the facts', 'Sell his gullak', 'Hide his coins in the garden'], 0, 'Calm, ask, check.', 'm'],
      ['If everyone sells their notes cheap because of a rumour, what happens?', ['They lose money and the trickster gains', 'Everyone becomes rich', 'Nothing changes'], 0, 'Panic selling helps only the trickster.', 't'],
      ['Which question best helps to bust a rumour?', ['"Who said it, and how do they know?"', '"How loud did they say it?"', '"What colour was their hat?"'], 0, 'Ask for the source and the proof.', 't'],
      ['Why is staying calm a money skill?', ['Calm people don\'t sell their things cheap in fear', 'Calm people get free coins', 'It makes coins shine'], 0, 'A calm mind protects your money.', 't']
    ]}
  };
  var CHEERS = ['Super!', 'Shabaash!', 'Wah!', 'Brilliant!', 'Money smart!', 'Ekdum sahi!'];
  var ORDER = [1, 2, 3, 4, 5, 6], TOTAL = ORDER.length, DRAW = { e: 3, m: 4, t: 3 }, PASS = 6;
  var KEY = 'av-journey-badges', got = {};
  try { got = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { got = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function $(id) { return document.getElementById(id); }
  function paint() {
    var n = 0, html = '';
    ORDER.forEach(function (i) { var on = !!got[i]; if (on) n++; html += '<span class="jr-b' + (on ? ' on' : '') + '">' + (on ? '⭐' : i) + '</span>'; });
    if ($('jr-badges')) $('jr-badges').innerHTML = html;
    if ($('jr-count')) $('jr-count').textContent = n + ' of ' + TOTAL + ' badges';
    document.querySelectorAll('.jr-stop[data-stop]').forEach(function (s) { var e = s.querySelector('.jr-earned'), id = s.getAttribute('data-stop'); if (e) e.hidden = !got[id]; s.classList.toggle('done', !!got[id]); });
  }
  /* 10 fresh questions: easy first, then medium, then tricky. Options are shuffled too. */
  /* questions seen in this chapter are remembered (shared with the worksheet quiz), so new ones come first */
  function seenGet(id) { try { return JSON.parse(localStorage.getItem('av-qseen-' + id) || '[]') || []; } catch (e) { return []; } }
  function seenAdd(id, list) { try { var s = seenGet(id); list.forEach(function (t) { if (s.indexOf(t) < 0) s.push(t); }); localStorage.setItem('av-qseen-' + id, JSON.stringify(s.slice(-200))); } catch (e) {} }
  function fresh(pool, n, seen) { var a = shuffle(pool.filter(function (q) { return seen.indexOf(q[0]) < 0; })), b = shuffle(pool.filter(function (q) { return seen.indexOf(q[0]) >= 0; })); return a.concat(b).slice(0, n); }
  function draw(bank, id) {
    var out = [], seen = seenGet(id);
    if (bank.every(function (q) { return seen.indexOf(q[0]) >= 0; })) { seen = []; try { localStorage.removeItem('av-qseen-' + id); } catch (e) {} }
    ['e', 'm', 't'].forEach(function (lv) {
      fresh(bank.filter(function (q) { return q[4] === lv; }), DRAW[lv], seen).forEach(function (q) {
        var idx = shuffle(q[1].map(function (_, k) { return k; }));
        out.push([q[0], idx.map(function (k) { return q[1][k]; }), idx.indexOf(q[2]), q[3], lv]);
      });
    });
    return out;
  }
  var qz = $('qz'), cur, idx, score, last, qs;
  var LV = { e: '⭐ Easy', m: '⭐⭐ Medium', t: '⭐⭐⭐ Tricky' };
  function open(id) {
    cur = QUIZ[id]; if (!cur) return; cur.id = id; qs = draw(cur.qs, id); seenAdd(id, qs.map(function (q) { return q[0]; })); idx = 0; score = 0; last = document.activeElement;
    $('qz-title').textContent = cur.title; $('qz-end').hidden = true; $('qz-main').hidden = false; qz.hidden = false; document.body.style.overflow = 'hidden'; show();
  }
  function close() { qz.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
  function show() {
    var q = qs[idx];
    $('qz-step').textContent = (idx + 1) + ' / ' + qs.length + '  ·  ' + LV[q[4]];
    $('qz-bar').style.width = (idx / qs.length * 100) + '%';
    $('qz-q').textContent = q[0]; $('qz-fb').hidden = true; $('qz-next').hidden = true; $('qz-opts').classList.remove('done');
    $('qz-opts').innerHTML = q[1].map(function (o, i) { return '<button type="button" class="qz-o" data-i="' + i + '">' + o + '</button>'; }).join('');
    var first = $('qz-opts').querySelector('button'); if (first) first.focus();
  }
  $('qz-opts').addEventListener('click', function (e) {
    var b = e.target.closest('.qz-o'); if (!b || $('qz-opts').classList.contains('done')) return;
    $('qz-opts').classList.add('done');
    var q = qs[idx], i = +b.getAttribute('data-i'), right = i === q[2];
    if (right) score++;
    $('qz-opts').querySelectorAll('.qz-o').forEach(function (o, k) { o.disabled = true; if (k === q[2]) o.classList.add('ok'); else if (k === i) o.classList.add('no'); });
    $('qz-fb').innerHTML = (right ? '<b>' + CHEERS[idx % CHEERS.length] + '</b> ' : '<b>Oops! Nice try.</b> ') + q[3];
    $('qz-fb').className = 'qz-fb ' + (right ? 'ok' : 'no'); $('qz-fb').hidden = false;
    $('qz-next').textContent = idx === qs.length - 1 ? 'See my stars ⭐' : 'Next →'; $('qz-next').hidden = false; $('qz-next').focus();
  });
  $('qz-next').addEventListener('click', function () { idx++; if (idx < qs.length) show(); else end(); });
  function end() {
    var n = qs.length;
    $('qz-bar').style.width = '100%'; $('qz-main').hidden = true; $('qz-end').hidden = false;
    var stars = score >= n - 1 ? 3 : score >= PASS ? 2 : 1;
    $('qz-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    var pr = $('qz-print'), on = $('qz-online');
    if (pr) { pr.hidden = !cur.pdf; if (cur.pdf) pr.href = cur.pdf; }
    if (on) { on.hidden = !cur.online; if (cur.online) on.href = cur.online; }
    if (score >= PASS) {
      var fresh = !got[cur.id]; got[cur.id] = 1; save(); paint(); if (fresh && window.AV && AV.track) AV.track('click', 'Badge earned: stop ' + cur.id);
      $('qz-endtitle').textContent = 'Badge unlocked: ' + cur.badge + '!';
      $('qz-endtext').textContent = 'You got ' + score + ' out of ' + n + '. ' + (cur.online ? 'Now do the worksheet, online or on paper, to finish your mission!' : 'Play again for new questions, and try for 3 stars!');
    } else {
      $('qz-endtitle').textContent = 'You got ' + score + ' out of ' + n + '!';
      $('qz-endtext').textContent = 'Watch the story once more and try again. Get ' + PASS + ' right to earn your badge. You will get new questions!';
    }
  }
  $('qz-again').addEventListener('click', function () { open(cur.id); });
  qz.querySelector('.qz-x').addEventListener('click', close);
  qz.addEventListener('click', function (e) { if (e.target === qz) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !qz.hidden) close(); });
  function wire(root) { (root || document).querySelectorAll('[data-quiz]').forEach(function (b) { if (b._w) return; b._w = 1; b.addEventListener('click', function () { open(b.getAttribute('data-quiz')); }); }); }
  wire(); paint();

  /* ---------- the journey keeps up with the YouTube channel by itself ----------
     Every long money story on the channel is matched to its stop (for the Watch button).
     A new long episode that has no stop yet is added as a new stop, with its quiz "coming soon". */
  var KNOWN = { 'oT4PNeUzQI4': 1, 'dYcmpA9nuzo': 2, 'YImd7jMmOrQ': 3 };
  var MATCH = [[6, /ख़?ज़?ाना|khazana|treasury/i], [4, /नकाबपोश|nakabposh|coins were invented|मोहर|mohar|stamp/i], [5, /नोट|\bnote/i]];
  var PICS = ['/images/arth-full.webp', '/images/vidya-full.webp', '/images/mumma-full.webp', '/images/mitthu-full.webp'];
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  function addAuto(list) {
    var box = $('jr-auto'); if (!box) return;
    var seen = {}, extra = [];
    list.filter(function (v) { return !v.short && v.pillar === 'money' && /money|coins?\b|सिक्क|पैस/i.test(v.title) && !/quiz|challenge|क्विज़|चैलेंज|trailer|teaser|compilation|intro/i.test(v.title); })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; })
      .forEach(function (v) {
        var stop = KNOWN[v.id];
        if (!stop) MATCH.some(function (m) { if (m[1].test(v.title) && !seen[m[0]]) { stop = m[0]; return true; } });
        if (stop && !seen[stop]) {
          seen[stop] = 1;
          var w = document.querySelector('#stop-' + stop + ' .jr-watch'); if (w && !KNOWN[v.id]) w.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);
        } else if (!stop) extra.push(v);
      });
    var n = TOTAL;
    box.innerHTML = extra.map(function (v, k) {
      n++;
      return '<div class="jr-stop jr-new"><div class="jr-num">STOP ' + n + '</div><img loading="lazy" class="jr-kid" src="' + PICS[k % PICS.length] + '" alt="">' +
        '<div class="jr-body"><span class="jr-newtag">NEW</span><h2>' + esc(v.title.split('|')[0].trim()) + '</h2>' +
        '<div class="jr-acts"><a class="jr-btn jr-watch" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener">▶ Watch story</a>' +
        '<span class="jr-btn jr-soon">🔒 Quiz &amp; worksheet coming soon</span></div></div></div>';
    }).join('');
    var later = $('jr-later'); if (later) later.querySelector('.jr-num').textContent = 'STOP ' + (n + 1);
  }
  if (window.AVFeed) window.AVFeed().then(addAuto).catch(function () {});
})();
