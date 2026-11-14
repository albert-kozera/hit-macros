        const productsCSV = `Name,Kcal,B,T,W
Jajko,145,14,10,0
Płatki owsiane,389,16.9,6.9,66.3
Skyr naturalny,64,12,0,4
Banan,89,1.1,0.2,22.8
Masło orzechowe,609,26,49,16
Bataty,86,2,0,20
Wołowina mielona chuda,148,21,7,0
Mozzarella light,157,19,8.5,1
Oliwa z oliwek,884,0,100,0
Warzywa mieszane,25,2,0,3
Chleb żytni razowy,227,5.9,1.7,51.2
Chleb pełnoziarnisty,216,6,2,44
Awokado,160,2,14.6,8.5
Pomidor,19,0.9,0.2,4.1
Odżywka białkowa whey,372,79,4,6
Mleko 2%,50,3.3,2,4.8
Serek wiejski,97,12,5,3
Mąka pszenna,364,10,1,76
Czekolada gorzka (70%),503,10,39,34
Miód,324,0.3,0,81
Masło,717,0.9,81.1,0.1
Proszek do pieczenia,51,1.4,0.2,11
Pinsa pełnoziarnista,250,8,4,45
Ciasto pełnoziarniste (domowe),211,6.1,3.9,41.1
Szynka chuda,110,20,3,1
Passata pomidorowa,25,1,0,5
Kakao,300,25,15,50
Pita,260,9,3,50
Kurczak pierś,110,23,1,0
Jogurt naturalny,60,4,3,4
Ser feta,260,14,21,4
Twaróg chudy,90,18,0.5,4
Truskawki,32,1,0,8
Makaron pełnoziarnisty,350,12,2,70
Sos sojowy,50,8,0,5
Olej sezamowy,884,0,100,0
Tortilla,300,8,8,50
Parmezan,400,35,28,0
Chleb tostowy,260,8,4,48
Owoce mieszane,50,1,0,12
Rzodkiewka,16,1,0,3
Szczypiorek,30,3,0,5
Bułka burger,250,8,3,48
Ziemniaki,77,2,0,17
Frytki,119,2.1,3.3,18.8
Sałata,15,1,0,3
Rukola,25,2,0,4
Owoce jagodowe,50,1,0,12
Gnocchi,150,4,1,30
Pesto,450,5,40,5
Papryka,30,1,0,6
Kukurydza,90,3,1,18
Salsa,40,1,0,8
Syrop klonowy bez cukru,20,0,0,5
Kurczak w sosie meksykańskim z ryżem [LIDL],132.1,7,2.6,20.2
Ryż basmati,349,8,0.9,78
Skrobia,343,0.3,0.1,85
Olej rzepakowy,884,0,100,0
Keczup,100,1.3,0.2,22
Ocet ryżowy,18,0,0,0.5
Sezam,573,17,50,23
Kolendra,23,2.1,0.5,3.7
Kasza jaglana,346,10.5,2.8,71.5
Jabłko,52,0.3,0.2,13.8
Cynamon,247,4,1.2,81
Schab,122,21.5,3.5,0
Bułka tarta,350,10,2,72
Ryż biały,349,7,0.6,78
Ogórek,15,0.7,0.1,3.6
Edamame,121,11,5,9
Olej lniany,884,0,100,0
Czosnek,149,6.4,0.5,33
Dynia,26,1,0.1,6.5
Cebula,40,1.1,0.1,9.3
Kurkuma,312,9.7,3.2,67
Imbir,80,1.8,0.8,18
Pomidory krojone z puszki,30,1.2,0.2,5.5
Kostka bulionu warzywnego,200,8,8,25
Vegeta,200,6,2,35
Pieprz czarny,251,10,3.3,64
Ryż parboiled,360,7.5,0.6,79
Koncentrat pomidorowy,82,4.3,0.5,18.9
Garam masala,379,14,15,50
Papryka ostra mielona,282,14,13,54
Brokuł,34,2.8,0.4,6.6
Twaróg półtłusty,120,14,4.5,3
Czosnek w proszku,331,16,0.7,73
Oregano,265,9,4.3,69
Natka pietruszki,36,3,0.8,6.3`;

        const categoriesCSV = `Product,Category
Bataty,🥦 Warzywa i Owoce
Banan,🥦 Warzywa i Owoce
Warzywa mieszane,🥦 Warzywa i Owoce
Awokado,🥦 Warzywa i Owoce
Pomidor,🥦 Warzywa i Owoce
Truskawki,🥦 Warzywa i Owoce
Owoce mieszane,🥦 Warzywa i Owoce
Rzodkiewka,🥦 Warzywa i Owoce
Szczypiorek,🥦 Warzywa i Owoce
Sałata,🥦 Warzywa i Owoce
Rukola,🥦 Warzywa i Owoce
Owoce jagodowe,🥦 Warzywa i Owoce
Papryka,🥦 Warzywa i Owoce
Kukurydza,🥦 Warzywa i Owoce
Salsa,🥦 Warzywa i Owoce
Ziemniaki,🥦 Warzywa i Owoce
Frytki,🍱 Gotowe posiłki
Gnocchi,🥦 Warzywa i Owoce
Jajko,🥚 Nabiał i Jajka
Skyr naturalny,🥚 Nabiał i Jajka
Mozzarella light,🥚 Nabiał i Jajka
Mleko 2%,🥚 Nabiał i Jajka
Serek wiejski,🥚 Nabiał i Jajka
Masło,🥚 Nabiał i Jajka
Mąka pszenna,🌾 Spiżarnia / Suche
Czekolada gorzka (70%),🌾 Spiżarnia / Suche
Miód,🌾 Spiżarnia / Suche
Proszek do pieczenia,🌾 Spiżarnia / Suche
Pinsa pełnoziarnista,🌾 Spiżarnia / Suche
Jogurt naturalny,🥚 Nabiał i Jajka
Ser feta,🥚 Nabiał i Jajka
Twaróg chudy,🥚 Nabiał i Jajka
Parmezan,🥚 Nabiał i Jajka
Wołowina mielona chuda,🥩 Mięso
Szynka chuda,🥩 Mięso
Kurczak pierś,🥩 Mięso
Płatki owsiane,🌾 Spiżarnia / Suche
Chleb żytni razowy,🌾 Spiżarnia / Suche
Chleb pełnoziarnisty,🌾 Spiżarnia / Suche
Masło orzechowe,🌾 Spiżarnia / Suche
Oliwa z oliwek,🌾 Spiżarnia / Suche
Odżywka białkowa whey,🌾 Spiżarnia / Suche
Ciasto pełnoziarniste (domowe),🌾 Spiżarnia / Suche
Passata pomidorowa,🌾 Spiżarnia / Suche
Kakao,🌾 Spiżarnia / Suche
Pita,🌾 Spiżarnia / Suche
Makaron pełnoziarnisty,🌾 Spiżarnia / Suche
Sos sojowy,🌾 Spiżarnia / Suche
Olej sezamowy,🌾 Spiżarnia / Suche
Tortilla,🌾 Spiżarnia / Suche
Chleb tostowy,🌾 Spiżarnia / Suche
Bułka burger,🌾 Spiżarnia / Suche
Pesto,🌾 Spiżarnia / Suche
Syrop klonowy bez cukru,🌾 Spiżarnia / Suche
Kurczak w sosie meksykańskim z ryżem [LIDL],🍱 Gotowe posiłki
Ryż basmati,🌾 Spiżarnia / Suche
Skrobia,🌾 Spiżarnia / Suche
Olej rzepakowy,🌾 Spiżarnia / Suche
Keczup,🌾 Spiżarnia / Suche
Ocet ryżowy,🌾 Spiżarnia / Suche
Sezam,🌾 Spiżarnia / Suche
Kolendra,🥦 Warzywa i Owoce
Kasza jaglana,🌾 Spiżarnia / Suche
Jabłko,🥦 Warzywa i Owoce
Cynamon,🌾 Spiżarnia / Suche
Schab,🥩 Mięso
Bułka tarta,🌾 Spiżarnia / Suche
Ryż biały,🌾 Spiżarnia / Suche
Ogórek,🥦 Warzywa i Owoce
Edamame,🥦 Warzywa i Owoce
Olej lniany,🌾 Spiżarnia / Suche
Czosnek,🥦 Warzywa i Owoce
Dynia,🥦 Warzywa i Owoce
Cebula,🥦 Warzywa i Owoce
Kurkuma,🌾 Spiżarnia / Suche
Imbir,🥦 Warzywa i Owoce
Pomidory krojone z puszki,🌾 Spiżarnia / Suche
Kostka bulionu warzywnego,🌾 Spiżarnia / Suche
Vegeta,🌾 Spiżarnia / Suche
Pieprz czarny,🌾 Spiżarnia / Suche
Ryż parboiled,🌾 Spiżarnia / Suche
Koncentrat pomidorowy,🌾 Spiżarnia / Suche
Garam masala,🌾 Spiżarnia / Suche
Papryka ostra mielona,🌾 Spiżarnia / Suche
Brokuł,🥦 Warzywa i Owoce
Twaróg półtłusty,🥚 Nabiał i Jajka
Czosnek w proszku,🌾 Spiżarnia / Suche
Oregano,🌾 Spiżarnia / Suche
Natka pietruszki,🥦 Warzywa i Owoce`;

        const mealsCSV = `Day,Meal,Person,Product,Amount,Unit
4,Pancakes z serka wiejskiego,Oliwia,Serek wiejski,134,g
4,Pancakes z serka wiejskiego,Oliwia,Jajko,2,szt
4,Pancakes z serka wiejskiego,Oliwia,Mleko 2%,50,ml
4,Pancakes z serka wiejskiego,Oliwia,Mąka pszenna,40,g
4,Pancakes z serka wiejskiego,Oliwia,Odżywka białkowa whey,20,g
4,Pancakes z serka wiejskiego,Oliwia,Proszek do pieczenia,5,g
4,Pancakes z serka wiejskiego,Oliwia,Czekolada gorzka (70%),10,g
4,Pancakes z serka wiejskiego,Oliwia,Masło,5,g
4,Pancakes z serka wiejskiego,Oliwia,Miód,10,g
4,Pancakes z serka wiejskiego,Albert,Serek wiejski,200,g
4,Pancakes z serka wiejskiego,Albert,Jajko,2,szt
4,Pancakes z serka wiejskiego,Albert,Mleko 2%,50,ml
4,Pancakes z serka wiejskiego,Albert,Mąka pszenna,60,g
4,Pancakes z serka wiejskiego,Albert,Odżywka białkowa whey,20,g
4,Pancakes z serka wiejskiego,Albert,Proszek do pieczenia,5,g
4,Pancakes z serka wiejskiego,Albert,Czekolada gorzka (70%),15,g
4,Pancakes z serka wiejskiego,Albert,Masło,3,g
4,Pancakes z serka wiejskiego,Albert,Miód,15,g
1,Śniadanie – omlet ze skyrem i bananem,Oliwia,Jajko,2,szt
1,Śniadanie – omlet ze skyrem i bananem,Oliwia,Płatki owsiane,40,g
1,Śniadanie – omlet ze skyrem i bananem,Oliwia,Skyr naturalny,100,g
1,Śniadanie – omlet ze skyrem i bananem,Oliwia,Banan,100,g
1,Śniadanie – omlet ze skyrem i bananem,Oliwia,Masło orzechowe,5,g
1,Śniadanie – omlet ze skyrem i bananem,Albert,Jajko,3,szt
1,Śniadanie – omlet ze skyrem i bananem,Albert,Płatki owsiane,85,g
1,Śniadanie – omlet ze skyrem i bananem,Albert,Skyr naturalny,150,g
1,Śniadanie – omlet ze skyrem i bananem,Albert,Banan,150,g
1,Śniadanie – omlet ze skyrem i bananem,Albert,Masło orzechowe,10,g
1,Obiad – zapiekanka z batata,Oliwia,Bataty,300,g
1,Obiad – zapiekanka z batata,Oliwia,Wołowina mielona chuda,150,g
1,Obiad – zapiekanka z batata,Oliwia,Mozzarella light,40,g
1,Obiad – zapiekanka z batata,Oliwia,Oliwa z oliwek,5,g
1,Obiad – zapiekanka z batata,Oliwia,Warzywa mieszane,175,g
1,Obiad – zapiekanka z batata,Albert,Bataty,450,g
1,Obiad – zapiekanka z batata,Albert,Wołowina mielona chuda,220,g
1,Obiad – zapiekanka z batata,Albert,Mozzarella light,60,g
1,Obiad – zapiekanka z batata,Albert,Oliwa z oliwek,8,g
1,Obiad – zapiekanka z batata,Albert,Warzywa mieszane,225,g
1,Kolacja – jajka + awokado,Oliwia,Chleb żytni razowy,80,g
1,Kolacja – jajka + awokado,Oliwia,Jajko,2,szt
1,Kolacja – jajka + awokado,Oliwia,Awokado,40,g
1,Kolacja – jajka + awokado,Oliwia,Pomidor,100,g
1,Kolacja – jajka + awokado,Albert,Chleb żytni razowy,130,g
1,Kolacja – jajka + awokado,Albert,Jajko,3,szt
1,Kolacja – jajka + awokado,Albert,Awokado,50,g
1,Kolacja – jajka + awokado,Albert,Pomidor,100,g
1,Shake proteinowy,Oliwia,Odżywka białkowa whey,25,g
1,Shake proteinowy,Oliwia,Mleko 2%,200,ml
1,Shake proteinowy,Albert,Odżywka białkowa whey,40,g
1,Shake proteinowy,Albert,Mleko 2%,350,ml
2,Śniadanie – owsianka,Oliwia,Płatki owsiane,34,g
2,Śniadanie – owsianka,Oliwia,Mleko 2%,135,ml
2,Śniadanie – owsianka,Oliwia,Odżywka białkowa whey,26,g
2,Śniadanie – owsianka,Oliwia,Banan,101,g
2,Śniadanie – owsianka,Oliwia,Masło orzechowe,14,g
2,Śniadanie – owsianka,Albert,Płatki owsiane,57,g
2,Śniadanie – owsianka,Albert,Mleko 2%,212,ml
2,Śniadanie – owsianka,Albert,Odżywka białkowa whey,40,g
2,Śniadanie – owsianka,Albert,Banan,141,g
2,Śniadanie – owsianka,Albert,Masło orzechowe,21,g
2,Obiad – domowa pizza,Oliwia,Ciasto pełnoziarniste (domowe),177,g
2,Obiad – domowa pizza,Oliwia,Mozzarella light,99,g
2,Obiad – domowa pizza,Oliwia,Szynka chuda,83,g
2,Obiad – domowa pizza,Oliwia,Passata pomidorowa,44,g
2,Obiad – domowa pizza,Oliwia,Oliwa z oliwek,8,g
2,Obiad – domowa pizza,Oliwia,Warzywa mieszane,55,g
2,Obiad – domowa pizza,Albert,Ciasto pełnoziarniste (domowe),321,g
2,Obiad – domowa pizza,Albert,Mozzarella light,135,g
2,Obiad – domowa pizza,Albert,Szynka chuda,106,g
2,Obiad – domowa pizza,Albert,Passata pomidorowa,50,g
2,Obiad – domowa pizza,Albert,Oliwa z oliwek,10,g
2,Obiad – domowa pizza,Albert,Warzywa mieszane,75,g
2,Kolacja – jajka + awokado,Oliwia,Jajko,2,szt
2,Kolacja – jajka + awokado,Oliwia,Chleb pełnoziarnisty,56,g
2,Kolacja – jajka + awokado,Oliwia,Awokado,37,g
2,Kolacja – jajka + awokado,Oliwia,Pomidor,74,g
2,Kolacja – jajka + awokado,Albert,Jajko,3,szt
2,Kolacja – jajka + awokado,Albert,Chleb pełnoziarnisty,102,g
2,Kolacja – jajka + awokado,Albert,Awokado,55,g
2,Kolacja – jajka + awokado,Albert,Pomidor,79,g
2,Shake proteinowy,Oliwia,Odżywka białkowa whey,30,g
2,Shake proteinowy,Oliwia,Mleko 2%,167,ml
2,Shake proteinowy,Albert,Odżywka białkowa whey,40,g
2,Shake proteinowy,Albert,Mleko 2%,302,ml
3,Śniadanie – owsianka czekoladowa,Oliwia,Płatki owsiane,40,g
3,Śniadanie – owsianka czekoladowa,Oliwia,Mleko 2%,106,ml
3,Śniadanie – owsianka czekoladowa,Oliwia,Odżywka białkowa whey,17,g
3,Śniadanie – owsianka czekoladowa,Oliwia,Banan,80,g
3,Śniadanie – owsianka czekoladowa,Oliwia,Kakao,4,g
3,Śniadanie – owsianka czekoladowa,Albert,Płatki owsiane,80,g
3,Śniadanie – owsianka czekoladowa,Albert,Mleko 2%,129,ml
3,Śniadanie – owsianka czekoladowa,Albert,Odżywka białkowa whey,22,g
3,Śniadanie – owsianka czekoladowa,Albert,Banan,160,g
3,Śniadanie – owsianka czekoladowa,Albert,Kakao,4,g
3,Obiad – pita z kurczakiem,Oliwia,Pita,96,g
3,Obiad – pita z kurczakiem,Oliwia,Kurczak pierś,103,g
3,Obiad – pita z kurczakiem,Oliwia,Warzywa mieszane,142,g
3,Obiad – pita z kurczakiem,Oliwia,Jogurt naturalny,42,g
3,Obiad – pita z kurczakiem,Oliwia,Ser feta,48,g
3,Obiad – pita z kurczakiem,Albert,Pita,194,g
3,Obiad – pita z kurczakiem,Albert,Kurczak pierś,133,g
3,Obiad – pita z kurczakiem,Albert,Warzywa mieszane,171,g
3,Obiad – pita z kurczakiem,Albert,Jogurt naturalny,52,g
3,Obiad – pita z kurczakiem,Albert,Ser feta,63,g
3,Kolacja – jajka i awokado,Oliwia,Jajko,3,szt
3,Kolacja – jajka i awokado,Oliwia,Awokado,96,g
3,Kolacja – jajka i awokado,Oliwia,Chleb żytni razowy,72,g
3,Kolacja – jajka i awokado,Oliwia,Pomidor,106,g
3,Kolacja – jajka i awokado,Oliwia,Twaróg chudy,55,g
3,Kolacja – jajka i awokado,Albert,Jajko,4,szt
3,Kolacja – jajka i awokado,Albert,Awokado,125,g
3,Kolacja – jajka i awokado,Albert,Chleb żytni razowy,144,g
3,Kolacja – jajka i awokado,Albert,Pomidor,129,g
3,Kolacja – jajka i awokado,Albert,Twaróg chudy,71,g
3,Shake proteinowy z truskawkami,Oliwia,Odżywka białkowa whey,21,g
3,Shake proteinowy z truskawkami,Oliwia,Mleko 2%,142,ml
3,Shake proteinowy z truskawkami,Oliwia,Truskawki,120,g
3,Shake proteinowy z truskawkami,Albert,Odżywka białkowa whey,27,g
3,Shake proteinowy z truskawkami,Albert,Mleko 2%,171,ml
3,Shake proteinowy z truskawkami,Albert,Truskawki,242,g
4,Obiad – makaron azjatycki,Oliwia,Makaron pełnoziarnisty,71,g
4,Obiad – makaron azjatycki,Oliwia,Kurczak pierś,97,g
4,Obiad – makaron azjatycki,Oliwia,Warzywa mieszane,110,g
4,Obiad – makaron azjatycki,Oliwia,Sos sojowy,10,g
4,Obiad – makaron azjatycki,Oliwia,Olej sezamowy,6,g
4,Obiad – makaron azjatycki,Albert,Makaron pełnoziarnisty,165,g
4,Obiad – makaron azjatycki,Albert,Kurczak pierś,200,g
4,Obiad – makaron azjatycki,Albert,Warzywa mieszane,150,g
4,Obiad – makaron azjatycki,Albert,Sos sojowy,10,g
4,Obiad – makaron azjatycki,Albert,Olej sezamowy,13,g
4,Kolacja – tortilla z wołowiną,Oliwia,Tortilla,81,g
4,Kolacja – tortilla z wołowiną,Oliwia,Wołowina mielona chuda,69,g
4,Kolacja – tortilla z wołowiną,Oliwia,Mozzarella light,31,g
4,Kolacja – tortilla z wołowiną,Oliwia,Warzywa mieszane,83,g
4,Kolacja – tortilla z wołowiną,Oliwia,Jogurt naturalny,28,g
4,Kolacja – tortilla z wołowiną,Albert,Tortilla,121,g
4,Kolacja – tortilla z wołowiną,Albert,Wołowina mielona chuda,108,g
4,Kolacja – tortilla z wołowiną,Albert,Mozzarella light,62,g
4,Kolacja – tortilla z wołowiną,Albert,Warzywa mieszane,125,g
4,Kolacja – tortilla z wołowiną,Albert,Jogurt naturalny,45,g
4,Shake proteinowy z bananem,Oliwia,Odżywka białkowa whey,21,g
4,Shake proteinowy z bananem,Oliwia,Mleko 2%,110,ml
4,Shake proteinowy z bananem,Oliwia,Banan,102,g
4,Shake proteinowy z bananem,Albert,Odżywka białkowa whey,33,g
4,Shake proteinowy z bananem,Albert,Mleko 2%,200,ml
4,Shake proteinowy z bananem,Albert,Banan,149,g
5,Śniadanie – tosty francuskie,Oliwia,Chleb tostowy,72,g
5,Śniadanie – tosty francuskie,Oliwia,Jajko,2,szt
5,Śniadanie – tosty francuskie,Oliwia,Mleko 2%,128,ml
5,Śniadanie – tosty francuskie,Oliwia,Owoce mieszane,72,g
5,Śniadanie – tosty francuskie,Albert,Chleb tostowy,130,g
5,Śniadanie – tosty francuskie,Albert,Jajko,3,szt
5,Śniadanie – tosty francuskie,Albert,Mleko 2%,117,ml
5,Śniadanie – tosty francuskie,Albert,Owoce mieszane,120,g
5,Obiad – spaghetti bolognese,Oliwia,Makaron pełnoziarnisty,57,g
5,Obiad – spaghetti bolognese,Oliwia,Wołowina mielona chuda,89,g
5,Obiad – spaghetti bolognese,Oliwia,Passata pomidorowa,320,g
5,Obiad – spaghetti bolognese,Oliwia,Parmezan,12,g
5,Obiad – spaghetti bolognese,Oliwia,Oliwa z oliwek,6,g
5,Obiad – spaghetti bolognese,Albert,Makaron pełnoziarnisty,100,g
5,Obiad – spaghetti bolognese,Albert,Wołowina mielona chuda,180,g
5,Obiad – spaghetti bolognese,Albert,Passata pomidorowa,400,g
5,Obiad – spaghetti bolognese,Albert,Parmezan,17,g
5,Obiad – spaghetti bolognese,Albert,Oliwa z oliwek,9,g
5,Kolacja – twaróg z rzodkiewką,Oliwia,Twaróg chudy,114,g
5,Kolacja – twaróg z rzodkiewką,Oliwia,Chleb żytni razowy,64,g
5,Kolacja – twaróg z rzodkiewką,Oliwia,Rzodkiewka,80,g
5,Kolacja – twaróg z rzodkiewką,Oliwia,Szczypiorek,10,g
5,Kolacja – twaróg z rzodkiewką,Oliwia,Jogurt naturalny,48,g
5,Kolacja – twaróg z rzodkiewką,Albert,Twaróg chudy,190,g
5,Kolacja – twaróg z rzodkiewką,Albert,Chleb żytni razowy,141,g
5,Kolacja – twaróg z rzodkiewką,Albert,Rzodkiewka,80,g
5,Kolacja – twaróg z rzodkiewką,Albert,Szczypiorek,10,g
5,Kolacja – twaróg z rzodkiewką,Albert,Jogurt naturalny,44,g
5,Shake proteinowy z bananem i masłem orzechowym,Oliwia,Odżywka białkowa whey,32,g
5,Shake proteinowy z bananem i masłem orzechowym,Oliwia,Mleko 2%,320,ml
5,Shake proteinowy z bananem i masłem orzechowym,Oliwia,Banan,57,g
5,Shake proteinowy z bananem i masłem orzechowym,Oliwia,Masło orzechowe,12,g
5,Shake proteinowy z bananem i masłem orzechowym,Albert,Odżywka białkowa whey,47,g
5,Shake proteinowy z bananem i masłem orzechowym,Albert,Mleko 2%,289,ml
5,Shake proteinowy z bananem i masłem orzechowym,Albert,Banan,126,g
5,Shake proteinowy z bananem i masłem orzechowym,Albert,Masło orzechowe,17,g
6,Śniadanie – twaróg z pomidorem,Oliwia,Twaróg chudy,150,g
6,Śniadanie – twaróg z pomidorem,Oliwia,Chleb żytni razowy,67,g
6,Śniadanie – twaróg z pomidorem,Oliwia,Pomidor,110,g
6,Śniadanie – twaróg z pomidorem,Oliwia,Oliwa z oliwek,6,g
6,Śniadanie – twaróg z pomidorem,Albert,Twaróg chudy,220,g
6,Śniadanie – twaróg z pomidorem,Albert,Chleb żytni razowy,147,g
6,Śniadanie – twaróg z pomidorem,Albert,Pomidor,171,g
6,Śniadanie – twaróg z pomidorem,Albert,Oliwa z oliwek,8,g
6,Obiad – burger wołowy,Oliwia,Bułka burger,54,g
6,Obiad – burger wołowy,Oliwia,Wołowina mielona chuda,125,g
6,Obiad – burger wołowy,Oliwia,Mozzarella light,23,g
6,Obiad – burger wołowy,Oliwia,Warzywa mieszane,55,g
6,Obiad – burger wołowy,Oliwia,Frytki,170,g
6,Obiad – burger wołowy,Oliwia,Oliwa z oliwek,6,g
6,Obiad – burger wołowy,Albert,Bułka burger,119,g
6,Obiad – burger wołowy,Albert,Wołowina mielona chuda,160,g
6,Obiad – burger wołowy,Albert,Mozzarella light,29,g
6,Obiad – burger wołowy,Albert,Warzywa mieszane,85,g
6,Obiad – burger wołowy,Albert,Frytki,170,g
6,Obiad – burger wołowy,Albert,Oliwa z oliwek,8,g
6,Kolacja – pinsa z mozzarellą,Oliwia,Pinsa pełnoziarnista,175,g
6,Kolacja – pinsa z mozzarellą,Oliwia,Mozzarella light,70,g
6,Kolacja – pinsa z mozzarellą,Oliwia,Szynka chuda,50,g
6,Kolacja – pinsa z mozzarellą,Oliwia,Passata pomidorowa,33,g
6,Kolacja – pinsa z mozzarellą,Oliwia,Rukola,20,g
6,Kolacja – pinsa z mozzarellą,Albert,Pinsa pełnoziarnista,225,g
6,Kolacja – pinsa z mozzarellą,Albert,Mozzarella light,88,g
6,Kolacja – pinsa z mozzarellą,Albert,Szynka chuda,64,g
6,Kolacja – pinsa z mozzarellą,Albert,Passata pomidorowa,52,g
6,Kolacja – pinsa z mozzarellą,Albert,Rukola,20,g
6,Shake proteinowy z owocami jagodowymi,Oliwia,Odżywka białkowa whey,25,g
6,Shake proteinowy z owocami jagodowymi,Oliwia,Mleko 2%,110,ml
6,Shake proteinowy z owocami jagodowymi,Oliwia,Owoce jagodowe,67,g
6,Shake proteinowy z owocami jagodowymi,Albert,Odżywka białkowa whey,38,g
6,Shake proteinowy z owocami jagodowymi,Albert,Mleko 2%,171,ml
6,Shake proteinowy z owocami jagodowymi,Albert,Owoce jagodowe,147,g
7,Śniadanie – jajka i twaróg,Oliwia,Jajko,2,szt
7,Śniadanie – jajka i twaróg,Oliwia,Twaróg chudy,90,g
7,Śniadanie – jajka i twaróg,Oliwia,Awokado,40,g
7,Śniadanie – jajka i twaróg,Oliwia,Chleb żytni razowy,80,g
7,Śniadanie – jajka i twaróg,Oliwia,Pomidor,60,g
7,Śniadanie – jajka i twaróg,Albert,Jajko,3,szt
7,Śniadanie – jajka i twaróg,Albert,Twaróg chudy,139,g
7,Śniadanie – jajka i twaróg,Albert,Awokado,73,g
7,Śniadanie – jajka i twaróg,Albert,Chleb żytni razowy,123,g
7,Śniadanie – jajka i twaróg,Albert,Pomidor,110,g
7,Obiad – gnocchi z kurczakiem,Oliwia,Gnocchi,204,g
7,Obiad – gnocchi z kurczakiem,Oliwia,Kurczak pierś,145,g
7,Obiad – gnocchi z kurczakiem,Oliwia,Pesto,22,g
7,Obiad – gnocchi z kurczakiem,Oliwia,Pomidor,83,g
7,Obiad – gnocchi z kurczakiem,Oliwia,Parmezan,11,g
7,Obiad – gnocchi z kurczakiem,Albert,Gnocchi,310,g
7,Obiad – gnocchi z kurczakiem,Albert,Kurczak pierś,185,g
7,Obiad – gnocchi z kurczakiem,Albert,Pesto,23,g
7,Obiad – gnocchi z kurczakiem,Albert,Pomidor,106,g
7,Obiad – gnocchi z kurczakiem,Albert,Parmezan,13,g
7,Kolacja – tortilla z wołowiną,Oliwia,Tortilla,60,g
7,Kolacja – tortilla z wołowiną,Oliwia,Wołowina mielona chuda,69,g
7,Kolacja – tortilla z wołowiną,Oliwia,Mozzarella light,31,g
7,Kolacja – tortilla z wołowiną,Oliwia,Warzywa mieszane,83,g
7,Kolacja – tortilla z wołowiną,Oliwia,Jogurt naturalny,28,g
7,Kolacja – tortilla z wołowiną,Albert,Tortilla,120,g
7,Kolacja – tortilla z wołowiną,Albert,Wołowina mielona chuda,108,g
7,Kolacja – tortilla z wołowiną,Albert,Mozzarella light,62,g
7,Kolacja – tortilla z wołowiną,Albert,Warzywa mieszane,125,g
7,Kolacja – tortilla z wołowiną,Albert,Jogurt naturalny,45,g
7,Shake proteinowy z kakao i bananem,Oliwia,Odżywka białkowa whey,23,g
7,Shake proteinowy z kakao i bananem,Oliwia,Mleko 2%,110,ml
7,Shake proteinowy z kakao i bananem,Oliwia,Kakao,3,g
7,Shake proteinowy z kakao i bananem,Oliwia,Banan,63,g
7,Shake proteinowy z kakao i bananem,Albert,Odżywka białkowa whey,36,g
7,Shake proteinowy z kakao i bananem,Albert,Mleko 2%,171,ml
7,Shake proteinowy z kakao i bananem,Albert,Kakao,4,g
7,Shake proteinowy z kakao i bananem,Albert,Banan,121,g
8,Placki proteinowe,Oliwia,Płatki owsiane,30,g
8,Placki proteinowe,Oliwia,Odżywka białkowa whey,30,g
8,Placki proteinowe,Oliwia,Jajko,1,szt
8,Placki proteinowe,Oliwia,Jogurt naturalny,60,g
8,Placki proteinowe,Oliwia,Mleko 2%,50,ml
8,Placki proteinowe,Oliwia,Syrop klonowy bez cukru,20,ml
8,Placki proteinowe,Oliwia,Banan,60,g
8,Placki proteinowe,Albert,Płatki owsiane,60,g
8,Placki proteinowe,Albert,Odżywka białkowa whey,40,g
8,Placki proteinowe,Albert,Jajko,2,szt
8,Placki proteinowe,Albert,Jogurt naturalny,100,g
8,Placki proteinowe,Albert,Mleko 2%,100,ml
8,Placki proteinowe,Albert,Syrop klonowy bez cukru,50,ml
8,Placki proteinowe,Albert,Banan,80,g
8,Obiad – quesadilla z kurczakiem,Oliwia,Tortilla,80,g
8,Obiad – quesadilla z kurczakiem,Oliwia,Kurczak pierś,104,g
8,Obiad – quesadilla z kurczakiem,Oliwia,Mozzarella light,80,g
8,Obiad – quesadilla z kurczakiem,Oliwia,Papryka,160,g
8,Obiad – quesadilla z kurczakiem,Oliwia,Kukurydza,42,g
8,Obiad – quesadilla z kurczakiem,Oliwia,Salsa,80,g
8,Obiad – quesadilla z kurczakiem,Albert,Tortilla,150,g
8,Obiad – quesadilla z kurczakiem,Albert,Kurczak pierś,121,g
8,Obiad – quesadilla z kurczakiem,Albert,Mozzarella light,125,g
8,Obiad – quesadilla z kurczakiem,Albert,Papryka,205,g
8,Obiad – quesadilla z kurczakiem,Albert,Kukurydza,82,g
8,Obiad – quesadilla z kurczakiem,Albert,Salsa,103,g
8,Kolacja – twaróg z rzodkiewką,Oliwia,Twaróg chudy,134,g
8,Kolacja – twaróg z rzodkiewką,Oliwia,Chleb żytni razowy,75,g
8,Kolacja – twaróg z rzodkiewką,Oliwia,Rzodkiewka,160,g
8,Kolacja – twaróg z rzodkiewką,Oliwia,Szczypiorek,10,g
8,Kolacja – twaróg z rzodkiewką,Oliwia,Jogurt naturalny,48,g
8,Kolacja – twaróg z rzodkiewką,Albert,Twaróg chudy,154,g
8,Kolacja – twaróg z rzodkiewką,Albert,Chleb żytni razowy,147,g
8,Kolacja – twaróg z rzodkiewką,Albert,Rzodkiewka,205,g
8,Kolacja – twaróg z rzodkiewką,Albert,Szczypiorek,10,g
8,Kolacja – twaróg z rzodkiewką,Albert,Jogurt naturalny,62,g
8,Shake proteinowy z bananem,Oliwia,Odżywka białkowa whey,22,g
8,Shake proteinowy z bananem,Oliwia,Mleko 2%,320,ml
8,Shake proteinowy z bananem,Oliwia,Banan,84,g
8,Shake proteinowy z bananem,Albert,Odżywka białkowa whey,26,g
8,Shake proteinowy z bananem,Albert,Mleko 2%,410,ml
8,Shake proteinowy z bananem,Albert,Banan,162,g
9,Śniadanie – jajka + awokado,Oliwia,Jajko,3,szt
9,Śniadanie – jajka + awokado,Oliwia,Chleb pełnoziarnisty,60,g
9,Śniadanie – jajka + awokado,Oliwia,Awokado,60,g
9,Śniadanie – jajka + awokado,Oliwia,Pomidor,100,g
9,Śniadanie – jajka + awokado,Albert,Jajko,3,szt
9,Śniadanie – jajka + awokado,Albert,Chleb pełnoziarnisty,90,g
9,Śniadanie – jajka + awokado,Albert,Awokado,70,g
9,Śniadanie – jajka + awokado,Albert,Pomidor,100,g
9,Śniadanie – jajka + awokado,Albert,Twaróg chudy,120,g
9,Obiad – kurczak w sosie meksykańskim z ryżem [LIDL],Oliwia,Kurczak w sosie meksykańskim z ryżem [LIDL],420,g
9,Obiad – kurczak w sosie meksykańskim z ryżem [LIDL],Albert,Kurczak w sosie meksykańskim z ryżem [LIDL],840,g
9,Kolacja – tortilla z wołowiną,Oliwia,Tortilla,62,g
9,Kolacja – tortilla z wołowiną,Oliwia,Wołowina mielona chuda,145,g
9,Kolacja – tortilla z wołowiną,Oliwia,Mozzarella light,50,g
9,Kolacja – tortilla z wołowiną,Oliwia,Warzywa mieszane,83,g
9,Kolacja – tortilla z wołowiną,Oliwia,Jogurt naturalny,60,g
9,Kolacja – tortilla z wołowiną,Albert,Tortilla,124,g
9,Kolacja – tortilla z wołowiną,Albert,Wołowina mielona chuda,135,g
9,Kolacja – tortilla z wołowiną,Albert,Mozzarella light,62,g
9,Kolacja – tortilla z wołowiną,Albert,Warzywa mieszane,376,g
9,Kolacja – tortilla z wołowiną,Albert,Jogurt naturalny,125,g
9,Shake proteinowy,Oliwia,Odżywka białkowa whey,30,g
9,Shake proteinowy,Oliwia,Mleko 2%,150,ml
9,Shake proteinowy,Albert,Odżywka białkowa whey,38,g
9,Shake proteinowy,Albert,Mleko 2%,150,ml
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Oliwia,Jajko,2,szt
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Oliwia,Skyr naturalny,150,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Oliwia,Płatki owsiane,30,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Oliwia,Owoce jagodowe,100,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Oliwia,Proszek do pieczenia,2,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Oliwia,Cynamon,1,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Oliwia,Olej rzepakowy,2,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Ryż biały,50,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Kurczak pierś,120,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Ogórek,100,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Awokado,40,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Edamame,50,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Szczypiorek,15,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Sos sojowy,14,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Masło orzechowe,17,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Ocet ryżowy,10,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Miód,5,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Olej lniany,2,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Oliwia,Czosnek,5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Dynia,216.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Ziemniaki,133.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Masło,10,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Cebula,36.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Czosnek,3.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Imbir,3.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Pomidory krojone z puszki,133.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Kostka bulionu warzywnego,3.35,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Vegeta,3,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Kurkuma,0.8,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Pieprz czarny,0.7,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Chleb pełnoziarnisty,60,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Oliwia,Olej rzepakowy,5,g
10,Shake proteinowy,Oliwia,Odżywka białkowa whey,35,g
10,Shake proteinowy,Oliwia,Mleko 2%,300,ml
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Albert,Jajko,3,szt
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Albert,Skyr naturalny,300,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Albert,Płatki owsiane,60,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Albert,Owoce jagodowe,150,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Albert,Proszek do pieczenia,3,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Albert,Cynamon,1.5,g
10,Śniadanie – omlet proteinowy ze skyrem i owocami,Albert,Olej rzepakowy,3,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Ryż biały,100,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Kurczak pierś,210,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Ogórek,90,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Awokado,85,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Edamame,90,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Szczypiorek,20,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Sos sojowy,18,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Masło orzechowe,32,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Ocet ryżowy,12,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Miód,9,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Olej lniany,4,g
10,Obiad – sałatka z chrupiącym ryżem i kurczakiem,Albert,Czosnek,6,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Dynia,216.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Ziemniaki,133.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Masło,10,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Cebula,36.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Czosnek,3.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Imbir,3.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Pomidory krojone z puszki,133.5,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Kostka bulionu warzywnego,3.35,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Vegeta,3,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Kurkuma,0.8,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Pieprz czarny,0.7,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Chleb pełnoziarnisty,90,g
10,Kolacja – zupa dyniowa z chlebem pełnoziarnistym,Albert,Olej rzepakowy,7,g
10,Shake proteinowy,Albert,Odżywka białkowa whey,50,g
10,Shake proteinowy,Albert,Mleko 2%,300,ml
11,Śniadanie – omlet ze skyrem i bananem,Oliwia,Jajko,2,szt
11,Śniadanie – omlet ze skyrem i bananem,Oliwia,Płatki owsiane,40,g
11,Śniadanie – omlet ze skyrem i bananem,Oliwia,Skyr naturalny,100,g
11,Śniadanie – omlet ze skyrem i bananem,Oliwia,Banan,80,g
11,Śniadanie – omlet ze skyrem i bananem,Albert,Jajko,3,szt
11,Śniadanie – omlet ze skyrem i bananem,Albert,Płatki owsiane,50,g
11,Śniadanie – omlet ze skyrem i bananem,Albert,Skyr naturalny,150,g
11,Śniadanie – omlet ze skyrem i bananem,Albert,Banan,70,g
11,Śniadanie – omlet ze skyrem i bananem,Albert,Masło orzechowe,10,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Ryż basmati,50,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Kurczak pierś,175,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Skrobia,10,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Olej rzepakowy,18,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Keczup,30,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Sos sojowy,20,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Ocet ryżowy,6,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Miód,24,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Sezam,10,g
11,Obiad – kurczak w słodkiej glazurze,Oliwia,Kolendra,5,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Ryż basmati,150,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Kurczak pierś,175,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Skrobia,35,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Olej rzepakowy,18,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Keczup,53,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Sos sojowy,35,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Ocet ryżowy,11,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Miód,55,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Sezam,18,g
11,Obiad – kurczak w słodkiej glazurze,Albert,Kolendra,9,g
11,Kolacja – kanapki z jajkiem i twarogiem,Oliwia,Chleb pełnoziarnisty,83,g
11,Kolacja – kanapki z jajkiem i twarogiem,Oliwia,Jajko,2,szt
11,Kolacja – kanapki z jajkiem i twarogiem,Oliwia,Twaróg chudy,62,g
11,Kolacja – kanapki z jajkiem i twarogiem,Oliwia,Warzywa mieszane,83,g
11,Kolacja – kanapki z jajkiem i twarogiem,Albert,Chleb pełnoziarnisty,80,g
11,Kolacja – kanapki z jajkiem i twarogiem,Albert,Jajko,3,szt
11,Kolacja – kanapki z jajkiem i twarogiem,Albert,Twaróg chudy,81,g
11,Kolacja – kanapki z jajkiem i twarogiem,Albert,Warzywa mieszane,129,g
11,Shake proteinowy,Oliwia,Odżywka białkowa whey,15,g
11,Shake proteinowy,Oliwia,Mleko 2%,150,ml
11,Shake proteinowy,Albert,Odżywka białkowa whey,40,g
11,Shake proteinowy,Albert,Mleko 2%,150,ml
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Oliwia,Kasza jaglana,50,g
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Oliwia,Mleko 2%,200,ml
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Oliwia,Jabłko,150,g
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Oliwia,Cynamon,1,g
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Oliwia,Skyr naturalny,100,g
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Albert,Kasza jaglana,60,g
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Albert,Mleko 2%,250,ml
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Albert,Jabłko,170,g
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Albert,Cynamon,1.5,g
12,Śniadanie – kasza jaglana z jabłkiem i cynamonem,Albert,Skyr naturalny,125,g
12,Obiad – kotlet schabowy z ziemniakami,Oliwia,Schab,130,g
12,Obiad – kotlet schabowy z ziemniakami,Oliwia,Jajko,1,szt
12,Obiad – kotlet schabowy z ziemniakami,Oliwia,Bułka tarta,20,g
12,Obiad – kotlet schabowy z ziemniakami,Oliwia,Mąka pszenna,10,g
12,Obiad – kotlet schabowy z ziemniakami,Oliwia,Olej rzepakowy,12,g
12,Obiad – kotlet schabowy z ziemniakami,Oliwia,Ziemniaki,250,g
12,Obiad – kotlet schabowy z ziemniakami,Oliwia,Masło,5,g
12,Obiad – kotlet schabowy z ziemniakami,Oliwia,Warzywa mieszane,100,g
12,Obiad – kotlet schabowy z ziemniakami,Albert,Schab,200,g
12,Obiad – kotlet schabowy z ziemniakami,Albert,Jajko,1,szt
12,Obiad – kotlet schabowy z ziemniakami,Albert,Bułka tarta,32,g
12,Obiad – kotlet schabowy z ziemniakami,Albert,Mąka pszenna,15,g
12,Obiad – kotlet schabowy z ziemniakami,Albert,Olej rzepakowy,20,g
12,Obiad – kotlet schabowy z ziemniakami,Albert,Ziemniaki,380,g
12,Obiad – kotlet schabowy z ziemniakami,Albert,Masło,8,g
12,Obiad – kotlet schabowy z ziemniakami,Albert,Warzywa mieszane,150,g
12,Kolacja – twaróg z warzywami i chlebem żytnim,Oliwia,Twaróg chudy,150,g
12,Kolacja – twaróg z warzywami i chlebem żytnim,Oliwia,Chleb żytni razowy,50,g
12,Kolacja – twaróg z warzywami i chlebem żytnim,Oliwia,Warzywa mieszane,120,g
12,Kolacja – twaróg z warzywami i chlebem żytnim,Oliwia,Oliwa z oliwek,5,g
12,Kolacja – twaróg z warzywami i chlebem żytnim,Albert,Twaróg chudy,250,g
12,Kolacja – twaróg z warzywami i chlebem żytnim,Albert,Chleb żytni razowy,80,g
12,Kolacja – twaróg z warzywami i chlebem żytnim,Albert,Warzywa mieszane,170,g
12,Kolacja – twaróg z warzywami i chlebem żytnim,Albert,Oliwa z oliwek,8,g
12,Shake proteinowy,Oliwia,Odżywka białkowa whey,25,g
12,Shake proteinowy,Oliwia,Mleko 2%,200,ml
12,Shake proteinowy,Albert,Odżywka białkowa whey,50,g
12,Shake proteinowy,Albert,Mleko 2%,350,ml
13,Śniadanie – jajecznica z twarogiem,Oliwia,Jajko,3,szt
13,Śniadanie – jajecznica z twarogiem,Oliwia,Twaróg chudy,110,g
13,Śniadanie – jajecznica z twarogiem,Oliwia,Chleb pełnoziarnisty,60,g
13,Śniadanie – jajecznica z twarogiem,Oliwia,Masło,8,g
13,Śniadanie – jajecznica z twarogiem,Oliwia,Keczup,25,g
13,Śniadanie – jajecznica z twarogiem,Oliwia,Szczypiorek,5,g
13,Śniadanie – jajecznica z twarogiem,Albert,Jajko,4,szt
13,Śniadanie – jajecznica z twarogiem,Albert,Twaróg chudy,150,g
13,Śniadanie – jajecznica z twarogiem,Albert,Chleb pełnoziarnisty,90,g
13,Śniadanie – jajecznica z twarogiem,Albert,Masło,12,g
13,Śniadanie – jajecznica z twarogiem,Albert,Keczup,30,g
13,Śniadanie – jajecznica z twarogiem,Albert,Szczypiorek,8,g
13,Obiad – Blacha butter chicken,Oliwia,Ryż parboiled,83,g
13,Obiad – Blacha butter chicken,Oliwia,Passata pomidorowa,146,g
13,Obiad – Blacha butter chicken,Oliwia,Kurczak pierś,175,g
13,Obiad – Blacha butter chicken,Oliwia,Olej rzepakowy,6,g
13,Obiad – Blacha butter chicken,Oliwia,Czosnek,4,g
13,Obiad – Blacha butter chicken,Oliwia,Imbir,4,g
13,Obiad – Blacha butter chicken,Oliwia,Koncentrat pomidorowy,6,g
13,Obiad – Blacha butter chicken,Oliwia,Garam masala,5,g
13,Obiad – Blacha butter chicken,Oliwia,Papryka ostra mielona,1,g
13,Obiad – Blacha butter chicken,Oliwia,Jogurt naturalny,42,g
13,Obiad – Blacha butter chicken,Oliwia,Masło,4,g
13,Obiad – Blacha butter chicken,Oliwia,Brokuł,62,g
13,Obiad – Blacha butter chicken,Albert,Ryż parboiled,147,g
13,Obiad – Blacha butter chicken,Albert,Passata pomidorowa,257,g
13,Obiad – Blacha butter chicken,Albert,Kurczak pierś,308,g
13,Obiad – Blacha butter chicken,Albert,Olej rzepakowy,11,g
13,Obiad – Blacha butter chicken,Albert,Czosnek,7,g
13,Obiad – Blacha butter chicken,Albert,Imbir,8,g
13,Obiad – Blacha butter chicken,Albert,Koncentrat pomidorowy,11,g
13,Obiad – Blacha butter chicken,Albert,Garam masala,8,g
13,Obiad – Blacha butter chicken,Albert,Papryka ostra mielona,1,g
13,Obiad – Blacha butter chicken,Albert,Jogurt naturalny,73,g
13,Obiad – Blacha butter chicken,Albert,Masło,7,g
13,Obiad – Blacha butter chicken,Albert,Brokuł,110,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Oliwia,Jajko,1,szt
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Oliwia,Twaróg półtłusty,75,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Oliwia,Mąka pszenna,69,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Oliwia,Mozzarella light,16,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Oliwia,Masło,3,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Oliwia,Proszek do pieczenia,1,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Oliwia,Czosnek w proszku,1,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Oliwia,Oregano,1,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Oliwia,Natka pietruszki,2,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Albert,Jajko,1,szt
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Albert,Twaróg półtłusty,125,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Albert,Mąka pszenna,115,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Albert,Mozzarella light,28,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Albert,Masło,5,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Albert,Proszek do pieczenia,2,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Albert,Czosnek w proszku,1,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Albert,Oregano,1,g
13,Kolacja – bułeczki twarogowe serowo-czosnkowe,Albert,Natka pietruszki,2,g
13,Kolacja – shake proteinowy,Oliwia,Odżywka białkowa whey,25,g
13,Kolacja – shake proteinowy,Oliwia,Mleko 2%,200,ml
13,Kolacja – shake proteinowy,Albert,Odżywka białkowa whey,25,g
13,Kolacja – shake proteinowy,Albert,Mleko 2%,200,ml
`;
