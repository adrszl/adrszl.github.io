# VikBooking + Vik Channel Manager / e4jConnect — weryfikacja dla Revenue Studio

**Data weryfikacji:** 2026-12-12  
**Status:** research oparty na oficjalnych stronach dostawcy i WordPress.org; bez zakupu licencji, aktywacji triala ani testu na rzeczywistym koncie OTA.  
**Cel:** ocenić, czy zestaw nadaje się do oferowania wdrożeń dla pojedynczych hoteli/obiektów noclegowych w ramach Revenue Studio.

## 1. Werdykt

**Rekomendacja: kwalifikować do pilota i oferty „Hotel Direct Booking + Channel Manager” dla pojedynczego operatora obiektu.**

VikBooking pełni rolę booking engine/PMS na stronie WordPress i obsługuje rezerwacje bezpośrednie. Vik Channel Manager wraz z aktywną subskrypcją e4jConnect zapewnia połączenia API z OTA i synchronizację stawek, dostępności oraz rezerwacji. To nie jest marketplace SaaS dla wielu niezależnych właścicieli: logika produktu jest single-vendor / single accommodation business na danej instalacji WordPress. Jeden obiekt może mieć wiele typów pokoi i jednostek; nie należy mylić tego z portalem, w którym wielu niezależnych właścicieli ma osobne konta i zarządza wyłącznie swoimi ofertami.

Źródła:  
- https://wordpress.org/plugins/vikbooking/  
- https://vikwp.com/plugin/vikbooking  
- https://vikwp.com/plugin/vikchannelmanager

## 2. Koszty — oficjalne ceny widoczne 2026-12-12

| Składnik | Cena publiczna | Model / uwagi |
|---|---:|---|
| VikBooking Pro | **149 EUR** | Jednorazowy zakup licencji na jedną witrynę; standardowo 1 rok aktualizacji i wsparcia. Odnowienie nie jest obowiązkowe, ale po wygaśnięciu nie ma nowych aktualizacji i wsparcia. |
| Vik Channel Manager | **89 EUR** | Jednorazowy zakup pluginu; bez ograniczenia domeny/licencji kluczem, ale wymaga VikBooking Pro na tej samej stronie i aktywnej subskrypcji e4jConnect. |
| Razem pluginy | **238 EUR** | Suma dwóch publicznych cen; nie zawiera subskrypcji kanałów. |
| e4jConnect | **Cena zmienna — kalkulator koszyka** | Subskrypcja zależy od liczby pokoi/jednostek, liczby i rodzaju kanałów oraz długości okresu. Dostępne okresy od 1 do 12 miesięcy (strona cennika wymienia też 24 miesiące w tabeli). Ceny per kanał nie są czytelnie renderowane w publicznym odczycie strony, dlatego nie wpisuję niezweryfikowanych kwot. |
| Trial e4jConnect | **30 dni bezpłatnie** | Oficjalna strona promuje 30-dniowy trial bez karty kredytowej. |

Ważne warunki:
- e4jConnect jest jedynym cyklicznym kosztem wymaganym do utrzymania aktywnych połączeń channel managera; subskrypcję można aktywować na wybrane okresy, bez obowiązku ciągłości.
- FAQ dostawcy opisuje wyjątek licencyjny: jeśli VikBooking, Vik Channel Manager i e4jConnect są kupione w ramach tego samego konta, wsparcie/aktualizacje obu pluginów są bezterminowe tak długo, jak aktywna jest subskrypcja e4jConnect.
- Dostawca deklaruje brak prowizji e4jConnect od rezerwacji; prowizje OTA (np. Booking.com/Airbnb) są niezależne i nadal obowiązują.
- Cena subskrypcji e4jConnect musi być kalkulowana dla konkretnego hotelu i jego kanałów przed ofertą. Nie podawać klientowi jednej stałej ceny channel managera.

Źródła:
- https://vikwp.com/plugin/vikbooking
- https://vikwp.com/plugin/vikchannelmanager
- https://vikwp.com/faq
- https://e4jconnect.com/pricing
- https://e4jconnect.com/
- https://e4jconnect.com/terms-and-conditions

## 3. OTA i zakres synchronizacji

Oficjalnie wymieniane kanały obejmują m.in.:
- Booking.com
- Airbnb
- Expedia Network
- Vrbo
- Agoda
- Google Hotel / Google Vacation Rentals (zależnie od typu obiektu i kwalifikacji)
- TripAdvisor / TripConnect
- Trivago Rate Connect
- Hostelworld
- Despegar
- Holiday Lettings, Flipkey, Otelz, Feratel, Pitchup, Campsites.co.uk i inne.

Dostawca deklaruje 18 integracji OTA oraz osobne integracje meta-search/direct booking. Lista i dostępność kanałów zależą od typu obiektu, regionu i aktywowanej subskrypcji.

Zakres deklarowany dla kanałów API:
- dwukierunkowa synchronizacja dostępności i rezerwacji;
- synchronizacja cen i restrykcji (np. długość pobytu, zamknięcie przyjazdu/wyjazdu), zależnie od możliwości konkretnego OTA;
- pobieranie nowych rezerwacji oraz aktualizacji/anulacji;
- mapowanie typów pokoi i planów taryfowych do odpowiednich ofert w OTA;
- zarządzanie kanałami z panelu WordPress.

**Nie obiecywać klientowi, że każda funkcja jest identyczna dla każdego kanału.** Przed wdrożeniem sprawdzić channel-specific capabilities, eligibility, wymagane konto OTA, mapping, ograniczenia taryf i status połączenia. Integracja Google Hotel/Google Vacation Rentals ma dodatkowe kryteria kwalifikacji i konfiguracji profilu obiektu.

Ważne rozróżnienie: VikBooking to booking engine rezerwacji direct na stronie; channel manager to osobna warstwa łącząca stronę z OTA. Sam VikBooking Pro może przyjmować rezerwacje direct, ale bez Channel Manager + aktywnego e4jConnect rezerwacje zewnętrzne trzeba ręcznie odnotowywać, aby utrzymać dostępność.

Źródła:
- https://e4jconnect.com/support-e4jconnect/vik-channel-manager-documentation
- https://e4jconnect.com/pricing
- https://e4jconnect.com/booking-channels
- https://vikwp.com/plugin/vikchannelmanager
- https://vikwp.com/faq

## 4. Model single-property / single-vendor

Dla Revenue Studio najważniejsza granica produktu:
- **Tak:** jedna instalacja WordPress dla jednego hotelu / operatora obiektu; wiele typów pokoi, wiele fizycznych jednostek danego typu, różne plany taryfowe, sezonowość, recepcja i personel z rolami.
- **Nie:** multi-vendor marketplace, gdzie niezależni właściciele rejestrują się, mają odseparowane konta i widzą/zarządzają wyłącznie własnymi pokojami i rezerwacjami.
- **Do indywidualnej weryfikacji:** operator zarządzający kilkoma obiektami pod jednym podmiotem. Przed ofertą trzeba potwierdzić, czy model i konfiguracja VikBooking na jednej instalacji pokryją strukturę klienta; nie zakładać, że to to samo co multi-vendor.

WordPress.org wprost odpowiada, że VikBooking nie służy do budowy portalu multi-vendor z niezależnymi właścicielami zarządzającymi własnymi pokojami/rezerwacjami. Produkt jest single-vendor, choć role recepcjonistów i managerów są dostępne.

Źródło: https://wordpress.org/plugins/vikbooking/

## 5. Wymagania wdrożeniowe i kolejność konfiguracji

Wymagane elementy pełnego rozwiązania:
1. Witryna WordPress dla hotelu (własna domena/hosting/SSL).
2. Zainstalowany i skonfigurowany VikBooking; utworzone typy pokoi, jednostki, plany taryfowe, ceny, dostępność, reguły pobytu i opłaty.
3. Zakup/aktywacja VikBooking Pro.
4. Instalacja pluginu Vik Channel Manager na tej samej witrynie.
5. Aktywna subskrypcja e4jConnect dla wybranych kanałów i liczby jednostek; wygenerowany API Key.
6. Wprowadzenie API Key w kreatorze Channel Managera i pobranie aktywowanych kanałów.
7. Dostęp do kont OTA klienta (np. Booking.com/Airbnb/Expedia) oraz wymagane uprawnienia/akceptacje po stronie kanału.
8. Mapowanie pokoi i planów taryfowych pomiędzy VikBooking i każdym OTA.
9. Konfiguracja zasad synchronizacji, powiadomień, ograniczeń, zadań cron i monitorowania statusu.
10. Testy: rezerwacja direct, OTA → WordPress, WordPress → OTA, modyfikacja, anulowanie, zamknięcie dostępności, zmiana cen/restrykcji i awaria/odnowienie subskrypcji.

Dokumentacja opisuje proces: VikBooking → Vik Channel Manager → subskrypcja e4jConnect/API Key → aktywacja kanałów → konfiguracja/mapping. Sam zakup pluginów nie aktywuje połączeń OTA.

### Wymagania techniczne
- Oficjalna strona produktu nadal pokazuje ogólne minimum WordPress 4+ i PHP 7+, natomiast bieżąca karta WordPress.org dla VikBooking podaje WordPress 4.7+ i PHP 7.4+. To są minima publikowane przez dostawcę, a nie zalecana konfiguracja nowego wdrożenia.
- W praktyce wdrażać na aktualnej, wspieranej wersji WordPress/PHP zgodnej z hostingiem i bieżącą wersją pluginu; przed wdrożeniem sprawdzić kompatybilność na stagingu. Nie uruchamiać nowego hotelu na przestarzałym PHP tylko dlatego, że karta produktu pokazuje stare minimum.
- Pluginy są natywne dla WordPress i mają własny framework CSS; można użyć istniejącego motywu lub przygotować własne UI. Customizacja wymaga testów aktualizacji i widoków booking engine.
- Channel Manager wymaga połączenia z usługą e4jConnect i zapisuje API Key w konfiguracji WordPress. Klucz traktować jak sekret: ograniczyć dostęp do administratorów, nie commitować do repozytorium i nie ujawniać w logach/screenach.
- Przed instalacją na produkcji wykonać backup, staging i testy kompatybilności z motywem, cache, security plugins, WPML/Polylang i bramką płatności.

Źródła:
- https://wordpress.org/plugins/vikbooking/
- https://vikwp.com/plugin/vikbooking
- https://vikwp.com/plugin/vikchannelmanager
- https://e4jconnect.com/support-e4jconnect/vik-channel-manager-documentation

## 6. Płatności, dane i ryzyka

- VikBooking reklamuje bezpośrednie rezerwacje i obsługę płatności; konkretne bramki i dostępność metod płatności należy dobrać do kraju hotelu i przetestować.
- Nie zakładać, że polski operator płatności będzie dostępny natywnie lub kompatybilny bez dodatkowej integracji. Przed ofertą wykonać test end-to-end konkretnej bramki.
- Zasady OTA i prowizje OTA pozostają niezależne od opłat e4jConnect.
- Dane rezerwacji i gości są przechowywane w bazie własnej witryny WordPress według deklaracji dostawcy; wymaga to odpowiedniego hostingu, backupów, retencji, zabezpieczeń i obowiązków RODO po stronie hotelu.
- Nie obiecywać całkowitego braku overbookingu bez scenariuszy testowych i sprawdzenia kanałów.
- Wycena wdrożenia powinna osobno wykazywać: prace Revenue Studio, licencje jednorazowe, cykliczną subskrypcję e4jConnect, opłaty/prowizje OTA, hosting i ewentualne bramki płatnicze.

## 7. Proponowany pakiet sprzedażowy Revenue Studio

**Hotel Direct Booking + OTA Sync (WordPress + VikBooking)**

Dla pojedynczego hotelu, pensjonatu, B&B, hostelu, willi lub operatora obiektu, który chce:
- przyjmować rezerwacje bezpośrednio na swojej stronie;
- zarządzać pokojami, taryfami i dostępnością z WordPress;
- połączyć wybrane OTA przez oficjalny channel manager;
- synchronizować rezerwacje, dostępność i ceny w zakresie obsługiwanym przez poszczególne kanały.

Zakres oferty:
- discovery i audyt obecnego PMS/OTA;
- projekt/odświeżenie strony i wdrożenie booking engine;
- konfiguracja pokoi, jednostek, taryf, sezonowości i polityk;
- instalacja i konfiguracja VikBooking Pro + Vik Channel Manager;
- konfiguracja e4jConnect i wybranych OTA;
- mapowanie pokoi/taryf, testy i szkolenie;
- monitoring i opieka powdrożeniowa.

**Wyłączenia / warunki:** multi-vendor marketplace, migracja złożonego PMS, integracje niestandardowe, automatyzacje poza udokumentowanym API, niepotwierdzone bramki płatnicze i kanały wymagają osobnego discovery/wyceny.

## 8. Lista kontrolna przed wyceną konkretnego hotelu

- [ ] Liczba fizycznych pokoi/jednostek i typów pokoi.
- [ ] Jeden obiekt czy kilka obiektów zarządzanych przez jeden podmiot?
- [ ] Obecny PMS / channel manager i warunki migracji.
- [ ] Aktywne OTA i typ konta/property ID dla każdego kanału.
- [ ] Wymagane kanały i dostępność ich integracji API dla danego obiektu.
- [ ] Plany taryfowe, occupancy pricing, LOS, CTA/CTD, min/max stay.
- [ ] Języki, waluty, podatki i opłaty lokalne.
- [ ] Płatności: zaliczka, pełna płatność, płatność na miejscu, operator.
- [ ] Anulacje, no-show, modyfikacje, zwroty i faktury.
- [ ] Role recepcji/managerów i zakres dostępu.
- [ ] Hosting, wersje WordPress/PHP, staging, backup, e-mail/SMTP.
- [ ] Koszt e4jConnect wyliczony w koszyku dla liczby pokoi i wybranych kanałów.
- [ ] Odpowiedzialność za dane gości, RODO, retencję i umowy powierzenia.
- [ ] Kryteria akceptacji testów end-to-end i plan awaryjny.

## 9. Ograniczenia tego researchu

- Nie aktywowano 30-dniowego triala ani nie podłączono kont OTA.
- Kwoty e4jConnect per channel nie były widoczne w tekstowym odczycie kalkulatora; należy policzyć je w interaktywnym koszyku dla konkretnej liczby pokoi i kanałów.
- Nie wykonano testu rezerwacji, płatności, anulacji ani synchronizacji na realnym środowisku.
- Ceny są snapshotem publicznych stron w dniu weryfikacji i należy je ponownie sprawdzić przy każdej ofercie.

## 10. Oficjalne źródła

1. VikBooking Pro: https://vikwp.com/plugin/vikbooking
2. Vik Channel Manager: https://vikwp.com/plugin/vikchannelmanager
3. VikWP FAQ: https://vikwp.com/faq
4. WordPress.org plugin listing: https://wordpress.org/plugins/vikbooking/
5. e4jConnect pricing: https://e4jconnect.com/pricing
6. e4jConnect channel manager overview: https://e4jconnect.com/software/channel-manager
7. e4jConnect channel list: https://e4jconnect.com/booking-channels
8. e4jConnect official documentation: https://e4jconnect.com/support-e4jconnect/vik-channel-manager-documentation
9. e4jConnect terms: https://e4jconnect.com/terms-and-conditions
